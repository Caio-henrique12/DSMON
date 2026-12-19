const { test }=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const crypto=require('node:crypto');
const base=path.join(__dirname,'..');
const map=fs.readFileSync(path.join(base,'aventura/js/data/expansion-maps.js'),'utf8');
const assets=fs.readFileSync(path.join(base,'aventura/js/data/assets.js'),'utf8');
const stories=fs.readFileSync(path.join(base,'aventura/js/data/expansion-config.js'),'utf8');
const leaders=[
 {key:'algoritmia',name:'LIA'},
 {key:'databurgh',name:'DANTE'},
 {key:'cifraria',name:'VERA'},
 {key:'protocolia',name:'MARINA'},
 {key:'portos',name:'CAIO'},
 {key:'kernelcity',name:'IONA'},
 {key:'terminalcity',name:'AXEL'}
];
for(const {key,name} of leaders){
 test(`Ginásio ${key}: modelo exclusivo e treinador preservado`,()=>{
  const match=map.match(new RegExp('"id": "leader_'+key+'"\\s*,\\s*"x": \\d+,\\s*"y": \\d+,\\s*"kind": "([^"]+)"'));
  assert.ok(match,`NPC líder de ${key} encontrado`);
  assert.equal(match[1],'leader_'+key);
  assert.match(map,new RegExp('"name": "Líder '+name+'"'));
  assert.match(map,new RegExp('"flag": "tr_gym_'+key+'"'));
  assert.ok(assets.includes("'leader_"+key+"'"));
  const f=path.join(base,'aventura/assets/characters/leader_'+key+'.png');
  const buf=fs.readFileSync(f);
  assert.equal(buf.subarray(0,8).toString('hex'),'89504e470d0a1a0a');
  assert.equal(buf.readUInt32BE(16),128);
  assert.equal(buf.readUInt32BE(20),128);
 });
}
test('Todas as oito spritesheets dos líderes são diferentes',()=>{
 const files=['leader.png',...leaders.map(({key})=>'leader_'+key+'.png')];
 const digests=files.map(f=>crypto.createHash('sha256').update(fs.readFileSync(path.join(base,'aventura/assets/characters',f))).digest('hex'));
 assert.equal(new Set(digests).size,8);
});
test('Identidade, flags e equipes existentes permanecem configuradas',()=>{
 assert.match(fs.readFileSync(path.join(base,'aventura/js/data/maps.js'),'utf8'),/Líder MASON/);
 for(const {key,name} of leaders){
  assert.match(stories,new RegExp('"leader": "'+name+'"'));
  assert.match(map,new RegExp('"flag": "tr_gym_'+key+'"'));
 }
});
