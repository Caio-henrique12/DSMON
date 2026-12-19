'use strict';
// node --test tests/tipos-elementais.test.cjs
const test=require('node:test');
const assert=require('node:assert/strict');
const vm=require('node:vm');
const fs=require('node:fs');
const path=require('node:path');
const root=path.resolve(__dirname,'..');
const E=require('../js/elemental-types.js');
const B=require('../js/combat-balance.js');
const ids=['fire','ghost','flying','dragon','crystal'];
const chart=[
 [1,1.5,.75,1,1],
 [1.5,1,1.5,1.5,1.5],
 [1.5,.75,1,1,.75],
 [1,.75,1,1,1.5],
 [1,.75,1.5,.75,1]
];
const sandbox={window:{DSMONElements:E},Math,console,randInt:()=>100};
vm.createContext(sandbox);
for(const f of ['aventura/js/data/types.js','aventura/js/data/moves.js','aventura/js/data/species.js','aventura/js/battle.js']){
 vm.runInContext(fs.readFileSync(path.join(root,f),'utf8'),sandbox,{filename:f});
}
// Dynamically add only a typeless target for reference; no game file changes.
vm.runInContext("SPECIES.__testneutral={name:'NEUTRAL',types:['NORMAL']}",sandbox);
const families=['codewisp','javaffe','phplume','pythos','rubynx'];
for(let ai=0;ai<5;ai++)for(let di=0;di<5;di++){
 const a=ids[ai],d=ids[di],wanted=chart[ai][di];
 test(`${a} → ${d}: matriz e ambos os motores = ${wanted}×`,()=>{
  assert.equal(E.multiplier(a,d),wanted);
  assert.equal(vm.runInContext(`typeEffectiveness('${a.toUpperCase()}',['${d.toUpperCase()}'])`,sandbox),wanted);
  const fighter={type:a,level:25,attack:45};
  const victim={type:d,level:25,defense:39};
  const move={type:a,power:18,accuracy:100};
  const got=B.resolve({attacker:fighter,target:victim,skill:move,random:()=>.7});
  const normal=B.resolve({attacker:fighter,target:{...victim,type:'neutral'},skill:move,random:()=>.7});
  assert.equal(got.hit,true);
  assert.equal(got.type,wanted);
  // Same engine/base formula; effectiveness applied only once before rounding.
  assert.ok(Math.abs(got.damage-normal.damage*wanted)<=1,`${got.damage} x ${normal.damage} expected ${wanted}`);
  const u={species:families[ai],level:25,atk:60,spa:60,def:50,spd:50};
  const t={species:families[di],level:25,atk:60,spa:60,def:50,spd:50};
  const mv={type:a.toUpperCase(),cat:'spec',power:80};
  sandbox._u=u;sandbox._t=t;sandbox._move=mv;
  const damage=vm.runInContext("calcDamage(_u,_t,_move,{atk:0,spa:0},{def:0,spd:0},false)",sandbox);
  const neutral=vm.runInContext("calcDamage(_u,{..._t,species:'__testneutral'},_move,{atk:0,spa:0},{def:0,spd:0},false)",sandbox);
  assert.equal(damage,Math.round(neutral*wanted),`Adventure ${a}/${d} ${damage} vs ${neutral}*${wanted}`);
 });
}
test('Fantasma → Fantasma neutro, demais 1,5 sem bônus de atributos',()=>{
 for(const d of ids) assert.equal(E.multiplier('ghost',d),d==='ghost'?1:1.5);
 assert.deepEqual(Object.keys(B.resolve({attacker:{type:'ghost',level:5,attack:11},target:{type:'fire',level:5,defense:10},skill:{type:'ghost',power:13},random:()=>.7})).sort(),['critical','damage','hit','type']);
});
test('Five starter families, evolutions and original IDs mapped without save mutation',()=>{
 const groups={dragon:['pythos','python','pydra'],flying:['phplume','phavion','phyperion'],ghost:['javaffe'],fire:['codewisp','scriptail','stackonix'],crystal:['rubynx','rubyxel','rubyrion']};
 for(const [type,species] of Object.entries(groups))for(const id of species){
  assert.equal(E.typeOf({species:id,type:'electric'}),type);
  assert.equal(vm.runInContext(`SPECIES['${id}'].types[0]`,sandbox),type.toUpperCase());
 }
});
test('move element has priority; legacy ELECTRIC follows species; neutral stays neutral',()=>{
 assert.equal(E.moveType({type:'fire'},{species:'pythos'}),'fire');
 assert.equal(E.moveType({type:'ELECTRIC'},{species:'pythos'}),'dragon');
 assert.equal(E.moveType({type:'NORMAL'},{species:'javaffe'}),null);
 assert.equal(E.moveType({}, {species:'phavion'}),'flying');
 assert.equal(E.factor({type:'ghost'},{species:'javaffe'},{species:'rubynx'}),1.5);
 assert.equal(E.factor({type:'fire'},{species:'phavion'},{species:'javaffe'}),1.5);
});
test('critical, arena, misses and variable power retain combat semantics',()=>{
 const attacker={level:20,attack:37,type:'ghost'},target={level:20,defense:33,type:'dragon'};
 const skill={power:18,type:'ghost',accuracy:100};
 const steady=B.resolve({attacker,target,skill,random:()=>.7});
 const crit=B.resolve({attacker,target,skill,random:(()=>{let n=0;return ()=>n++===0?.7:0})()});
 assert.equal(steady.type,1.5);
 assert.equal(crit.type,1.5);
 assert.equal(crit.critical,true);
 assert.ok(crit.damage>steady.damage);
 assert.equal(B.resolve({attacker,target,skill:{...skill,accuracy:10},random:()=>.9}).hit,false);
});
test('adventure status/fixed moves have no accidental elemental damage mutation',()=>{
 assert.equal(vm.runInContext("typeEffectiveness('NORMAL',['GHOST'])",sandbox),1);
 assert.equal(vm.runInContext("typeEffectiveness('FIRE',['FIRE'])",sandbox),1);
 assert.ok(B.resolve({attacker:{level:5,attack:10,type:'fire'},target:{level:5,defense:10,type:'ghost'},skill:{type:'fire',power:13},random:()=>.7}).damage>=1);
});

test('digital legacy arena still benefits dragon and flying without granting ghost a special bonus',()=>{
 const fighter={level:15,attack:27,type:'dragon'},target={level:15,defense:28,type:'fire'};
 const opts={attacker:fighter,target,skill:{type:'dragon',power:17,accuracy:100},world:false,random:()=>.7};
 const neutral=B.resolve({...opts,arenaType:'water'}).damage;
 const digital=B.resolve({...opts,arenaType:'electric'}).damage;
 assert.ok(digital>=neutral);
 const ghost=B.resolve({...opts,attacker:{...fighter,type:'ghost'},skill:{type:'ghost',power:17,accuracy:100},arenaType:'electric'}).damage;
 const noArena=B.resolve({...opts,attacker:{...fighter,type:'ghost'},skill:{type:'ghost',power:17,accuracy:100},arenaType:'water'}).damage;
 assert.equal(ghost,noArena);
});
