const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const base=path.resolve(__dirname,'../aventura');
const player=()=>({map:'bedroom',party:[],vault:[],flags:{},bag:{},badges:[],story:{version:2,talked:{},events:{},visited:{},quests:{},history:[]}});
function storyEnv(p=player()) {
  const ctx=vm.createContext({
    Game:{player:p},SPECIES:{pythos:{name:'Pythos'},phplume:{name:'Phplume'},rubynx:{name:'Rubynx'}},
    MAPS:{bedroom:{name:'Meu Quarto'},hometown:{name:'Vila do Código'}},
    SaveSys:{toLocal:()=>true},UI:{},console
  });
  vm.runInContext(fs.readFileSync(path.join(base,'js/story.js'),'utf8'),ctx);
  return {Story:vm.runInContext('Story',ctx),player:p};
}
test('objetivo inicial pede para descer as escadas e falar com a mãe',()=>{
 const {Story}=storyEnv();assert.match(Story.mainObjective()[1],/escada.+mãe/i);
});
test('a conversa com a mãe aponta ao laboratório e ao professor',()=>{
 const p=player();p.flags.sent_off=true;
 const {Story}=storyEnv(p);assert.match(Story.mainObjective()[1],/Professor Thiago.*laboratório/i);
});
test('escolha do inicial conduz ao primeiro duelo, não a uma missão inventada',()=>{
 const p=player();p.flags.sent_off=true;p.flags.starter=true;p.party=[{species:'pythos'}];
 const {Story}=storyEnv(p);assert.match(Story.mainObjective()[1],/REX/i);
});
test('vitória contra REX orienta a captura de dois DSMONs',()=>{
 const p=player();p.flags={sent_off:true,starter:true,rex_gone:true};p.party=[{species:'pythos'}];
 const {Story}=storyEnv(p);assert.match(Story.mainObjective()[1],/Capture 2 DSMONs.*0\/2/);
});
test('uma captura registrada mantém o progresso da missão',()=>{
 const p=player();p.flags={sent_off:true,starter:true,rex_gone:true};p.party=[{species:'pythos'}];p.story.introCaptures=1;
 const {Story}=storyEnv(p);assert.match(Story.mainObjective()[1],/1\/2/);
});
test('duas capturas liberam a orientação do ginásio, sem bloquear caminhos',()=>{
 const p=player();p.flags={sent_off:true,starter:true,rex_gone:true};p.party=[{species:'pythos'}];p.story.introCaptures=2;
 const {Story}=storyEnv(p);assert.match(Story.mainObjective()[1],/MASON/);
});
test('saves antigos usam equipe e reserva para recuperar capturas sem apagar dados',()=>{
 const p=player();p.flags={sent_off:true,starter:true,rex_gone:true};p.party=[{species:'pythos'},{species:'phplume'}];p.vault=[{species:'rubynx'}];
 const {Story}=storyEnv(p);assert.equal(Story.introductoryCaptures(),2);
 assert.equal(p.story.introCaptures,undefined);assert.match(Story.mainObjective()[1],/MASON/);
});
test('um save com insígnia anterior mantém a progressão independentemente das capturas',()=>{
 const p=player();p.flags={sent_off:true,starter:true,rex_gone:true,tr_mason:true};p.party=[{species:'pythos'}];
 const {Story}=storyEnv(p);assert.match(Story.mainObjective()[0],/CONCLUÍDO/);
});
test('o terminal em pixel art é compacto, e o vaso não é instanciado no ginásio',()=>{
 const src=fs.readFileSync(path.join(base,'js/data/assets.js'),'utf8');
 assert.doesNotMatch(src,/d\.detail === 'gym'\s*\?\s*\[/);
 const {execFileSync}=require('node:child_process');
 const {width,height}=JSON.parse(execFileSync('python',['-c',`from PIL import Image; import json; i=Image.open(${JSON.stringify(path.join(base,'assets/overworld/terminal_dsmon.png'))}); print(json.dumps({'width':i.width,'height':i.height}))`],{encoding:'utf8'}));
 assert.ok(width<=24 && height<=28);
});
