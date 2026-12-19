/* Floresta dos Algoritmos — área jogável construída em grade com arte 16px.
   Carregada após visual-world.js para preservar o resto do mundo. */
(()=>{
  const forest=MAPS.floresta;
  forest.rows=["TTTTTTTTT::::TTTTTTTTTTT", "TTTTTTTTT::::TTTTTTTTTTT", "TTTTTTTTT::::TTTTTTTTTTT", "TTTTTt::::::TTTTTTTTTTTT", "TTTTT::::::TTTTTT:TTTTTT", "TTTT::::.::s:TT:::::TTTT", "TTT:::T...:::::::::::TTT", "TTTT::TT...::::::T::::TT", "TTTT:.TT:.:TT::::Tt:::TT", "TTTT...:::TTTT:::TTs::TT", "TTT.....:TTT::::::::::TT", "TTT:...Tt::::::::::::TTT", "TT:s:.TT::::::TT:tTTTTTT", "TTTD:.T:::::TTTTT.TTTTTT", "TT::...:::TTTTTT...tTTTT", "TTT....::TTTTt:.....TTTT", "TTTt...::::T.:::...:TTTT", "TTTTt.:::::...:tT.:::TTT", "TTTT:::TT:::::.:TTT::TTT", "TTTT::TTTT:.:::::TT:::TT", "TTTt::TTTTTT.:::::T::TTT", "TTt:::T.tTTTTTt::::::TTT", "TT::::...TTTTTt:::::tTTT", "TT:::.s...T:TTT::www:TTT", "TT::::...::::::::wwws:TT", "TT:::::.:::.:::::wDw..TT", "TTT::::::t.:::::::::.:TT", "TTTTT:TTt:::s.T:::s::TTT", "TTTTTTTTT::::TTTTT:TTTTT", "TTTTTTTTT::::TTTTTTTTTTT"];
  // Saída para Algoritmia compartilha o corredor x9-10 do mapa vizinho.
  forest.rows[0]=forest.rows[0].slice(0,11)+'TT'+forest.rows[0].slice(13);
  forest.rows[29]=forest.rows[29].slice(0,11)+'TT'+forest.rows[29].slice(13);
  forest.signs={"6,23": "__quest__forest_key", "20,24": "__treasure__floresta:greatball:1", "3,12": "FENDA ENTRE AS RAÍZES\nUma passagem leva à Clareira Oculta.", "12,27": "FLORESTA DOS ALGORITMOS\nTrilhas sinuosas. Encontre a saída ao norte.", "18,27": "POSTO DOS GUARDIÕES\nOrientação e observação da floresta.", "11,5": "TRILHA DAS ROTINAS\nA lógica encontra seu caminho entre as árvores.", "19,9": "UMA PEDRA ANTIGA\nHá símbolos { } e < / > cobertos por musgo."};
  forest.warps={
    '3,13':{map:'hollow',x:8,y:12,facing:'up'},
    '18,25':{map:'forest_post',x:6,y:7,facing:'up'}
  };
  forest.encounters={rate:.115,levels:[9,13],table:[
    ['phplume',37],['pythos',28],['codewisp',20],['rubynx',11],['scriptail',4]
  ]};
  const placements={"floresta_tr_0": [6, 10, "down"], "floresta_tr_1": [19, 20, "left"], "rex_forest": [14, 7, "down"]};
  for(const npc of forest.npcs){
    const pos=placements[npc.id];if(!pos)continue;
    [npc.x,npc.y,npc.facing]=pos;
  }
  const mainScout=forest.npcs.find(n=>n.id==='floresta_tr_0');
  if(mainScout){
    mainScout.trainer.range=2;
    mainScout.trainer.name='Exploradora ÍRIS';
    mainScout.trainer.intro=['ÍRIS: Encontrei várias trilhas entre as raízes.','Será que sua estratégia consegue atravessar a floresta?'];
    mainScout.trainer.after=['ÍRIS: A floresta recompensa quem explora com atenção.'];
  }
  const trailRanger=forest.npcs.find(n=>n.id==='floresta_tr_1');
  if(trailRanger){
    trailRanger.trainer.range=2;
    trailRanger.trainer.name='Guarda SILAS';
    trailRanger.trainer.intro=['SILAS: Minha missão é proteger os DSMONs desta floresta.','Vamos treinar sem prejudicar a natureza!'];
    trailRanger.trainer.after=['SILAS: Respeite as trilhas. Uma passagem antiga fica a oeste.'];
  }
  forest.npcs.push(
    {id:'forest_guard',x:12,y:26,kind:'hiker_verde',facing:'left',dialog:[
      'GUARDA NOA: Bem-vindo à Floresta dos Algoritmos!',
      'Siga a trilha sinuosa até o norte para chegar à Vila Algoritmia.',
      'À direita fica nosso posto; à esquerda, uma velha clareira escondida.'
    ]},
    {id:'forest_botanist',x:5,y:18,kind:'villager2_turquesa',facing:'right',dialog:[
      'BOTÂNICA ELI: As folhas desta região armazenam pequenos sinais luminosos.',
      'Alguns DSMONs aparecem apenas na grama alta. O Scriptail é bem raro por aqui.',
      'Tente descobrir o segredo atrás das raízes a oeste!'
    ]}
  );
  MAPS.hollow={
    name:'CLAREIRA OCULTA',outdoor:true,rows:[
      "TTTTTTTTTTTTTTTT",
      "TTTTTTT....TTTTT",
      "TTTTTTT....TTTTT",
      "TTTTTTT....TTTTT",
      "TTTTTT.....TTTTT",
      "TTTTTT.....s...T",
      "T..TTT.........T",
      "T..TTT......TTTT",
      "TTT...s.....TTTT",
      "TTT.........TTTT",
      "TTT..........TTT",
      "TTTT........TTTT",
      "TTTT........TTTT",
      "T.......m......T",
      "TTTTTTTTTTTTTTTT"
    ],
    // Entrada é (8,12) via floresta (3,13), retorno ao atravessar (8,13).
    warps:{'8,13':{map:'floresta',x:3,y:14,facing:'down'}},
    signs:{
      '11,5':'__treasure__hollow:greatball:3',
      '6,8':'MEMORIAL DAS RAÍZES\nUma inscrição antiga: nossas memórias alimentam a floresta.'
    },
    npcs:[{id:'hollow_keeper',x:11,y:9,kind:'prof',facing:'left',dialog:[
      'PESQUISADOR RAUL: Você descobriu a Clareira Oculta!',
      'Esta floresta preserva o registro mais antigo de nossa região. Procure perto do altar.',
      'Não deixe que a Ordem Null apague nossa história.'
    ]}],
    encounters:{rate:.07,levels:[10,14],table:[['codewisp',45],['phplume',35],['scriptail',20]]}
  };
  MAPS.forest_post={
    name:'POSTO DOS GUARDIÕES',rows:["wwwwwwwwwwww", "w__________w", "w__b____b__w", "w_____k____w", "w__nn______w", "w__________w", "w_______s__w", "w__________w", "w_____m____w", "wwwwwwwwwwww"],
    warps:{'6,8':{map:'floresta',x:18,y:26,facing:'down'}},
    signs:{'8,6':'MAPA FLORESTAL\nA saída norte leva à Vila Algoritmia. Uma clareira secreta fica a oeste.'},
    npcs:[{id:'post_keeper',x:6,y:2,kind:'scout_verde',facing:'down',dialog:[
      'GUARDIÃO LEO: Este posto ajuda os viajantes da floresta.',
      'As trilhas são seguras se você seguir as placas e respeitar os DSMONs.',
      'Existem atalhos a leste e uma clareira de raízes antigas a oeste.'
    ]}]
  };
})();
