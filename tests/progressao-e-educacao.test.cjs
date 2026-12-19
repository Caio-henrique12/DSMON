'use strict';
// run: node --test tests/progressao-e-educacao.test.cjs
const test=require('node:test');
const assert=require('node:assert/strict');
const vm=require('node:vm');
const fs=require('node:fs');
const path=require('node:path');
const root=path.resolve(__dirname,'..');
const P=require(path.join(root,'js/progression-core.js'));
const B=require(path.join(root,'js/combat-balance.js'));
const Biome=require(path.join(root,'js/biome-catalog.js'));
const sandbox={window:{}};vm.createContext(sandbox);
vm.runInContext(fs.readFileSync(path.join(root,'js/educational-questions.js'),'utf8'),sandbox);
const Q=sandbox.window.DSMONEducationalQuestions;
for(const [level,hp] of [[1,15],[5,25],[10,40],[15,55],[20,75],[30,110],[50,180],[100,355]]){
 test(`vida no nível ${level}: aproximadamente ${hp}`,()=>assert.equal(P.maxHp(level,55),hp));
}
test('a progressão de vida e atributos é monotônica até 100',()=>{
 for(let level=2;level<=100;level++){
  assert.ok(P.maxHp(level,55)>=P.maxHp(level-1,55));
  assert.ok(P.stat(level,55)>=P.stat(level-1,55));
 }
});
test('espécies têm diferenças reais sem crescimento exagerado',()=>{
 assert.ok(P.maxHp(20,75)>P.maxHp(20,45));
 assert.ok(P.stat(20,75)>P.stat(20,45));
});
test('migração mantém exatamente a proporção de vida e preserva derrotas',()=>{
 assert.equal(P.preserveHp(50,100,30),15);
 assert.equal(P.preserveHp(100,100,30),30);
 assert.equal(P.preserveHp(0,100,30),0);
 assert.equal(P.preserveHp(-8,100,30),0);
});
test('estágios clássicos passam a níveis de referência 5,15,30',()=>{
 assert.deepEqual([1,2,3].map(P.classicLevel),[5,15,30]);
});
test('dano básico nível 5 fica na faixa-alvo',()=>{
 const d=B.resolve({attacker:{level:5,attack:10},target:{level:5,defense:10,type:'ghost'},skill:{power:13,type:'fire',accuracy:100},random:()=>.7});
 assert.ok(d.damage>=5&&d.damage<=10,d.damage);
});
test('dano aumenta com nível em confronto equilibrado',()=>{
 function dmg(level){return B.resolve({attacker:{level,attack:P.stat(level,55)},target:{level,defense:P.stat(level,55),type:'fire'},skill:{power:13,type:'fire',accuracy:100},random:()=>.7}).damage;}
 for(const [prev,lv] of [[1,5],[5,10],[10,15],[15,20],[20,30],[30,50]])assert.ok(dmg(lv)>dmg(prev),`level ${lv}: ${dmg(lv)} vs ${dmg(prev)}`);
});
test('criatura muito inferior não causa dano desproporcional',()=>{
 const d=B.resolve({attacker:{level:5,attack:10},target:{level:50,defense:55,type:'fire'},skill:{power:13,type:'fire',accuracy:100},random:()=>.7});
 assert.ok(d.damage<=4,d.damage);
});
test('poder de habilidade especial aumenta dano, hit chance respeitado',()=>{
 const data={attacker:{level:10,attack:20},target:{level:10,defense:18,type:'fire'},random:()=>.7};
 const basic=B.resolve({...data,skill:{power:13,type:'fire',accuracy:100}});
 const special=B.resolve({...data,skill:{power:38,type:'fire',accuracy:100}});
 assert.ok(special.damage>basic.damage);
 const miss=B.resolve({...data,skill:{power:40,type:'fire',accuracy:40}});
 assert.equal(miss.hit,false);
});
test('todos os mapas-chave chegam ao bioma correto',()=>{
 const examples={floresta:'forest',coast:'ocean',tunnel:'lava',cryptpath:'cipher',corepath:'circuit',nullbase:'void',hometown:'data',stonegate:'stone'};
 for(const [map,biome] of Object.entries(examples))assert.equal(Biome.forMap(map),biome);
});
test('todas as questões adicionais têm respostas válidas e explicação',()=>{
 for(const level of ['easy','medium','hard']){
  assert.ok(Q[level].length>=4);
  for(const q of Q[level]){
   assert.ok(q.text&&q.topic&&q.explanation,JSON.stringify(q));
   if(level==='hard')assert.ok(q.answers.length&&q.answers.every(Boolean));
   else{assert.ok(q.options.length>=3);assert.ok(q.correct>=0&&q.correct<q.options.length);}
  }
 }
});
test('conteúdo ambiental usa biomas reais para perguntas regionais',()=>{
 const biomeNames=new Set(Object.keys(Biome.PALETTES));
 for(const level of ['easy','medium','hard'])for(const q of Q[level])for(const b of q.biomes||[])assert.ok(biomeNames.has(b));
});
