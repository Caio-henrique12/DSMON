/* DSMON RPG: matriz elemental oficial. Uma única fonte para ambos os motores. */
(function(root){
  'use strict';
  const ORDER=Object.freeze(['fire','ghost','flying','dragon','crystal']);
  const INFO=Object.freeze({
    fire:Object.freeze({name:'FOGO',icon:'🔥',color:'#f58c4e'}),
    ghost:Object.freeze({name:'FANTASMA',icon:'👻',color:'#ae87e9'}),
    flying:Object.freeze({name:'VOADOR',icon:'🪽',color:'#8dccf5'}),
    dragon:Object.freeze({name:'DRAGÃO',icon:'🐉',color:'#9189fa'}),
    crystal:Object.freeze({name:'CRISTAL',icon:'💎',color:'#76e7dc'})
  });
  // Linhas: elemento do GOLPE; colunas: elemento do ALVO.
  const CHART=Object.freeze({
    fire:Object.freeze({fire:1,ghost:1.5,flying:.75,dragon:1,crystal:1}),
    ghost:Object.freeze({fire:1.5,ghost:1,flying:1.5,dragon:1.5,crystal:1.5}),
    flying:Object.freeze({fire:1.5,ghost:.75,flying:1,dragon:1,crystal:.75}),
    dragon:Object.freeze({fire:1,ghost:.75,flying:1,dragon:1,crystal:1.5}),
    crystal:Object.freeze({fire:1,ghost:.75,flying:1.5,dragon:.75,crystal:1})
  });
  const FAMILIES=Object.freeze({
    pythos:'dragon',python:'dragon',pydra:'dragon',
    phplume:'flying',phavion:'flying',phyperion:'flying',
    javaffe:'ghost',codeswisp:'fire',codewisp:'fire',scriptail:'fire',stackonix:'fire',
    rubynx:'crystal',rubyxel:'crystal',rubyrion:'crystal',rubyrionmax:'crystal',
    ruby:'crystal'
  });
  function normalize(t){
    if(t==null)return null;
    const key=String(t).trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
    const aliases={fogo:'fire',fantasma:'ghost',voador:'flying',dragao:'dragon',cristal:'crystal'};
    const val=aliases[key]||key;
    return INFO[val]?val:null;
  }
  function speciesType(species){
    const key=String(species||'').toLowerCase().replace(/[^a-z0-9]/g,'').replace(/^world_/,'');
    return FAMILIES[key]||null;
  }
  function typeOf(creature){
    if(!creature)return null;
    if(typeof creature==='string')return speciesType(creature)||normalize(creature);
    // Species always wins over old saved `type` fields such as ELECTRIC.
    const species=speciesType(creature.worldSpecies||creature.species||creature.id||creature.name);
    if(species)return species;
    if(Array.isArray(creature.types))return normalize(creature.types[0]);
    return normalize(creature.type);
  }
  function moveType(move,user){
    if(!move)return typeOf(user);
    // Explicit five-type skills retain their own element (even cross-type attacks).
    const direct=normalize(move.type);
    if(direct)return direct;
    // Older ELECTRIC skills follow their now reclassified creature families.
    // Explicit NORMAL / non-elemental moves stay neutral; not every move has STAB.
    if(!move.type||String(move.type).toLowerCase()==='electric')return typeOf(user);
    return null;
  }
  function multiplier(attackType,defenderTypes){
    const a=normalize(attackType);if(!a)return 1;
    const targets=Array.isArray(defenderTypes)?defenderTypes:[defenderTypes];
    // Canonical creatures have one type, but retain multi-type multiplication support.
    return targets.reduce((m,t)=>m*(CHART[a][normalize(t)]??1),1);
  }
  const factor=(move,user,target)=>multiplier(moveType(move,user),Array.isArray(target)?target:[typeOf(target)]);
  const feedback=(m)=>m>1?'É SUPER EFETIVO!':m<1?'NÃO FOI MUITO EFETIVO...':'';
  const marker=(m)=>m>1?'▲ 1,5×':m<1?'▼ 0,75×':'= 1×';
  const api=Object.freeze({ORDER,INFO,CHART,FAMILIES,normalize,speciesType,typeOf,moveType,multiplier,factor,feedback,marker});
  root.DSMONElements=api;
  if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
