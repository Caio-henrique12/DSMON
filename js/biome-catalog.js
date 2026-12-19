/* Shared lookup: overworld map IDs -> original, procedural battle environments. */
(function(root){
 'use strict';
 const MAP_BIOMES={
  bedroom:'data',house:'data',lab:'data',rexhouse:'data',hometown:'data',stonegate:'stone',
  route1:'forest',route2:'forest',floresta:'forest',hollow:'forest',forest_post:'forest',algoritmia:'forest',
  route3:'stone',tunnel:'lava',cifraria:'cipher',cryptpath:'cipher',vaultroom:'cipher',
  coast:'ocean',coralroute:'ocean',archiveisland:'ocean',portos:'ocean',
  protocolia:'circuit',terminalcity:'circuit',kernelcity:'circuit',corepath:'circuit',
  databurgh:'data',nullbase:'void',finalroute:'void',victoryroad:'stone',league:'void'
 };
 const PALETTES={
  forest:{name:'Floresta dos Algoritmos',sky:'#102a2b',glow:'#307f6c',horizon:'#1b493d',ground:'#234832',edge:'#83cc92',line:'#6ee3c0',code:'if (caminho) {'},
  ocean:{name:'Costa dos Pacotes',sky:'#0a2445',glow:'#287ea0',horizon:'#255a87',ground:'#255f7b',edge:'#a2edeb',line:'#71e5fb',code:'await navegar()'},
  lava:{name:'Terra dos Erros Fatais',sky:'#371325',glow:'#9d372b',horizon:'#5f2433',ground:'#472a35',edge:'#fb9853',line:'#ffbb68',code:'try { compilar() }'},
  cipher:{name:'Criptografia Antiga',sky:'#1a173c',glow:'#6351a0',horizon:'#383065',ground:'#30294e',edge:'#b6a2ef',line:'#c5a7ff',code:'encrypt(dados)'},
  circuit:{name:'Núcleo de Circuitos',sky:'#0a1e30',glow:'#156073',horizon:'#164455',ground:'#183946',edge:'#4cf3d6',line:'#65eadf',code:'for (let i=0; i<n; i++)'},
  data:{name:'Cidade dos Dados',sky:'#18233b',glow:'#42589b',horizon:'#283f62',ground:'#303b50',edge:'#9fbeec',line:'#a0d7ff',code:'const memoria = []'},
  stone:{name:'Pedreiras do Kernel',sky:'#27303a',glow:'#626b79',horizon:'#3e4a4f',ground:'#3c4845',edge:'#c2d8b1',line:'#b5e7b7',code:'while (ativo) {}'},
  void:{name:'Fortaleza Null',sky:'#1b122b',glow:'#66306f',horizon:'#362248',ground:'#2b2039',edge:'#eb9cdb',line:'#e98de0',code:'if (erro) debug()'}
 };
 function forMap(id){const name=String(id||'').toLowerCase();if(MAP_BIOMES[name])return MAP_BIOMES[name];
  if(/forest|florest|grass|route|algoritm/.test(name))return 'forest';
  if(/coast|port|sea|coral|island/.test(name))return 'ocean';
  if(/null|final|league/.test(name))return 'void';
  if(/crypt|cifra|cipher/.test(name))return 'cipher';
  if(/core|kernel|protocol|terminal/.test(name))return 'circuit';
  if(/tunnel|fire|lava|volcan/.test(name))return 'lava';
  return 'data';}
 const forArena=type=>type==='fire'?'lava':type==='water'?'ocean':type==='electric'?'circuit':'data';
 root.DSMONBiome=Object.freeze({forMap,forArena,MAP_BIOMES,PALETTES});
 if(typeof module!=='undefined'&&module.exports)module.exports=root.DSMONBiome;
})(typeof window!=='undefined'?window:globalThis);
