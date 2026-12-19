// ===== Map data =====
// Tile legend:
//   . grass   : path    t tall grass (encounters)   T tree    W water
//   F flowers f fence   r roof   w wall   D door(warp)   s sign
//   _ floor   k counter m exit mat(warp)  b bookshelf  O boulder
//   B bed     h stairs(warp)
//   R center roof   M mart roof   c center emblem   g mart emblem
//   H healing machine   G goods shelf   n bench
//   1 2 3 starter desks   x void
// Solid: T W f r w s k b O B R M c g H G n 1 2 3 x  (D, m, h are walkable warps)
const SOLID_TILES = new Set(['T', 'W', 'f', 'r', 'w', 's', 'k', 'b', 'O', 'B',
  'R', 'M', 'c', 'g', 'H', 'G', 'n', '1', '2', '3', 'x']);

// All names and dialogue below are original.
const MAPS = {
  // ------------------------------------------------ Player's bedroom (upstairs)
  bedroom: {
    name: 'MEU QUARTO',
    rows: [
      'wwwwwwwwww',
      'wBB___b_hw',
      'wBB______w',
      'w______b_w',
      'w________w',
      'w________w',
      'wwwwwwwwww',
    ],
    warps: { '8,1': { map: 'house', x: 8, y: 2, facing: 'down' } },
    signs: {},
    npcs: [],
  },

  // ------------------------------------------------ Player's house (downstairs)
  house: {
    name: 'MINHA CASA',
    rows: [
      'wwwwwwwwww',
      'w_______hw',
      'w____kk__w',
      'w_nn_____w',
      'w________w',
      'w________w',
      'w___m____w',
      'wwwwwwwwww',
    ],
    warps: {
      '8,1': { map: 'bedroom', x: 8, y: 2, facing: 'down' },
      '4,6': { map: 'hometown', x: 4, y: 8, facing: 'down' },
    },
    signs: {},
    npcs: [
      { id: 'mom', x: 4, y: 3, kind: 'parent', facing: 'down', special: 'parent' },
    ],
  },

  // ------------------------------------------------ VILA DO CÓDIGO (start town)
  // Buildings are ~7 tiles tall as drawn, so each footprint keeps 4 clear
  // rows above it (made solid at runtime while the building image covers them).
  hometown: {
    name: 'VILA DO CÓDIGO',
    outdoor: true,
    rows: [
      'TTTTTTTTT::TTTTTTTTT',
      'T........::........T',
      'T........::........T',
      'T........::........T',
      'T........::........T',
      'T.rrrrr..::..rrrrr.T',
      'T.rrrrr..::..rrrrr.T',
      'T.wwDww..::..wwDww.T',
      'T.s.:....::....:s..T',
      'T::::::::::::::::::T',
      'T..FF..........FF..T',
      'T..FF..........FF..T',
      'T..................T',
      'T..................T',
      'T..................T',
      'T.......rrrrr......T',
      'T.......rrrrr......T',
      'T.......wwDww.s....T',
      'T.........:........T',
      'T.........:........T',
      'T..................T',
      'TTTTTTTTTTTTTTTTTTTT',
    ],
    links: { up: 'route1' },
    warps: {
      '4,7':  { map: 'house',    x: 4, y: 5, facing: 'up' },
      '15,7': { map: 'rexhouse', x: 5, y: 4, facing: 'up' },
      '10,17':{ map: 'lab',      x: 5, y: 6, facing: 'up' },
    },
    signs: {
      '2,8':  "MINHA CASA\nA luz da varanda ficou acesa para você.",
      '16,8': "CASA DO REX\nO tapete diz 'SÓ VENCEDORES'.",
      '14,17': "LABORATÓRIO DSMON DO PROFESSOR THIAGO\n\"Toda jornada começa com uma amizade.\"",
    },
    npcs: [
      { id: 'hv1', x: 14, y: 13, kind: 'villager', facing: 'down',
        dialog: [
          'Entrar na grama alta sem um DSMON? Péssima ideia!',
          'DSMONs selvagens aparecem quando você menos espera.',
          'Quer um parceiro? Procure o Professor Thiago no laboratório ao sul.',
        ] },
      { id: 'hv2', x: 5, y: 12, kind: 'villager2', facing: 'down',
        dialog: [
          'Minhas costas doem. Vou dar uma dica em vez de batalhar!',
          'Os tipos fazem diferença! Água supera Fogo, Fogo supera Planta e Planta supera Água.',
          'Efeitos de estado ajudam! Veneno causa dano e paralisia facilita capturas.',
        ] },
    ],
  },

  // ------------------------------------------------ Rex's house
  rexhouse: {
    name: 'CASA DO REX',
    rows: [
      'wwwwwwwwww',
      'w_b____b_w',
      'w________w',
      'w_kk_____w',
      'w________w',
      'w____m___w',
      'wwwwwwwwww',
    ],
    warps: { '5,5': { map: 'hometown', x: 15, y: 8, facing: 'down' } },
    signs: {},
    npcs: [
      { id: 'aunt', x: 4, y: 2, kind: 'villager2', facing: 'down',
        dialog: [
          "Olá! Você procura o REX? Ele foi para o laboratório do Professor Thiago logo cedo.",
          'Ele só falava que escolheria o DSMON mais forte antes de todos!',
          "No fundo, ele é um bom garoto. Bem no fundo...",
        ] },
    ],
  },

  // ------------------------------------------------ Professor Thiago's lab
  lab: {
    name: 'LABORATÓRIO DO PROFESSOR THIAGO',
    rows: [
      'wwwwwwwwwwww',
      'wbb______bbw',
      'w__________w',
      'w__________w',
      'w___kkk____w',
      'w__________w',
      'w__________w',
      'w____m_____w',
      'wwwwwwwwwwww',
    ],
    warps: { '5,7': { map: 'hometown', x: 10, y: 18, facing: 'down' } },
    signs: {},
    npcs: [
      { id: 'prof', x: 5, y: 2, kind: 'prof', facing: 'down', special: 'prof' },
      { id: 'rex', x: 8, y: 3, kind: 'rival', facing: 'down', hiddenIf: 'rex_gone',
        dialog: [
          "REX: Ah, é você! Finalmente acordou!",
          "REX: Só estou esperando porque o Professor Thiago mandou. Escolha logo!",
        ] },
    ],
  },

  // ------------------------------------------------ ROTA DOS BYTES (route)
  route1: {
    name: 'ROTA DOS BYTES',
    outdoor: true,
    rows: [
      'TTTTTTTTT::TTTTTTTTT',
      'T........::........T',
      'T..ttt...::...ttt..T',
      'T..ttt...::...ttt..T',
      'T.ttttt..::..ttttt.T',
      'T........::........T',
      'T.tttt...::...tttt.T',
      'T.tttt...::...tttt.T',
      'T.tttt...::...tttt.T',
      'T........::........T',
      'T..s.....::........T',
      'T........::........T',
      'T......s.::..ttttt.T',
      'T........::..ttttt.T',
      'T........::..ttttt.T',
      'T........::........T',
      'T.WW.....::.....WW.T',
      'T.WW.....::.....WW.T',
      'T........::........T',
      'Tttt.....::.....tttT',
      'Tttt.....::.....tttT',
      'T........::........T',
      'T........::........T',
      'TTTTTTTTT::TTTTTTTTT',
    ],
    links: { up: 'stonegate', down: 'hometown' },
    warps: {},
    signs: {
      '3,10': 'ROTA DOS BYTES\nDSMONs selvagens vivem na grama alta!',
      '7,12': '__chip_memoria__',
    },
    encounters: {
      rate: 0.14,
      levels: [2, 5],
      table: [
        ['phplume', 30], ['pythos', 30], ['rubynx', 20], ['javaffe', 20],
      ],
    },
    npcs: [
      { id: 'cal', x: 8, y: 8, kind: 'scout', facing: 'right',
        trainer: {
          flag: 'tr_cal', name: 'Explorador CAL', range: 3,
          party: [['pythos', 4]], prize: 100,
          intro: ['Pare! Ninguém passa pela Rota dos Bytes sem falar comigo!',
                  'E aqui, dizer olá significa BATALHAR!'],
          loseText: 'Perdi na minha própria rota!',
          after: ['Nada mal! Você mantém a calma na pressão.',
                  'O ginásio da Cidade do Sistema valoriza isso. Vá conhecer!'],
        } },
      { id: 'mira', x: 11, y: 13, kind: 'picnic', facing: 'left',
        trainer: {
          flag: 'tr_mira', name: 'Treinadora MIRA', range: 3,
          party: [['rubynx', 4], ['javaffe', 4]], prize: 80,
          intro: ['Psiu! Quase pisou nos meus amigos insetos!',
                  'Para se desculpar, batalhe comigo! Eles adoram treinar!'],
          loseText: 'Fui derrotada!',
          after: ['DSMONs crescem rápido! Hoje um Rubynx, amanhã uma evolução!',
                  'Treine um você também. Há vários nesta grama.'],
        } },
    ],
  },

  // ------------------------------------------------ CIDADE DO SISTEMA (gym town)
  stonegate: {
    name: 'CIDADE DO SISTEMA',
    outdoor: true,
    rows: [
      'TTTTTTTTTTTTTTTTTTTT',
      'T..................T',
      'T..................T',
      'T..................T',
      'T..................T',
      'T....rrrrrrr.......T',
      'T....rrrrrrr.......T',
      'T....wwwDwww..s....T',
      'T.......:..........T',
      'T.......:..........T',
      'T.......:..........T',
      'T.RRRRR.:....MMMMM.T',
      'T.RRRRR.:....MMMMM.T',
      'T.wcDww.:....wDgww.T',
      'T.s.:...:.....:..s.T',
      'T...::::::::::::...T',
      'T........:.........T',
      'T..s.....:.........T',
      'T........:.........T',
      'TTTTTTTTT::TTTTTTTTT',
    ],
    links: { down: 'route1' },
    warps: {
      '4,13':  { map: 'healstone', x: 6, y: 5, facing: 'up' },
      '14,13': { map: 'shop1',     x: 5, y: 4, facing: 'up' },
      '8,7':   { map: 'gym',       x: 6, y: 9, facing: 'up' },
    },
    signs: {
      '14,7': 'CIDADE DO SISTEMA GYM\nLíder: MASON, a Muralha Ambulante.',
      '2,14': 'CENTRO DSMON\nCure toda sua equipe gratuitamente.',
      '17,14': 'LOJA DSMON\nTudo de que um treinador precisa.',
      '3,17': 'CIDADE DO SISTEMA\n"Construída na rocha, movida pela coragem."',
    },
    npcs: [
      { id: 'sv1', x: 13, y: 16, kind: 'villager2', facing: 'down',
        dialog: [
          'Vai desafiar MASON? Então preste atenção!',
          'A equipe dele resiste a ataques fracos.',
          'Use golpes fortes ou desgaste com veneno e efeitos de estado.',
        ] },
      { id: 'sv2', x: 16, y: 16, kind: 'villager', facing: 'left',
        dialog: [
          'O Centro DSMON curou meu Phplume em segundos! Incrível!',
          'Descanse a equipe antes do ginásio. Não entre cansado!',
        ] },
    ],
  },

  // ------------------------------------------------ Interiors (Stonegate)
  healstone: {
    name: 'CENTRO DSMON',
    rows: [
      'wwwwwwwwwwww',
      'w__H_______w',
      'w__kkkkkk__w',
      'w__________w',
      'w_n______n_w',
      'w__________w',
      'w_____m____w',
      'wwwwwwwwwwww',
    ],
    warps: { '6,6': { map: 'stonegate', x: 4, y: 14, facing: 'down' } },
    signs: {},
    npcs: [
      { id: 'nurse1', x: 5, y: 1, kind: 'nurse', facing: 'down', special: 'nurse' },
    ],
  },

  shop1: {
    name: 'LOJA DSMON',
    rows: [
      'wwwwwwwwww',
      'w___G_GG_w',
      'w_kkkk___w',
      'w________w',
      'w______G_w',
      'w____m___w',
      'wwwwwwwwww',
    ],
    warps: { '5,5': { map: 'stonegate', x: 14, y: 14, facing: 'down' } },
    signs: {},
    npcs: [
      { id: 'clerk1', x: 3, y: 1, kind: 'clerk', facing: 'down', special: 'shop' },
    ],
  },

  gym: {
    name: 'GINÁSIO DA CIDADE DO SISTEMA',
    rows: [
      'wwwwwwwwwwww',
      'w__________w',
      'w__________w',
      'w__O____O__w',
      'w__________w',
      'w____O_____w',
      'w__________w',
      'w__________w',
      'w__O____O__w',
      'w__________w',
      'w_____m____w',
      'wwwwwwwwwwww',
    ],
    warps: { '6,10': { map: 'stonegate', x: 8, y: 8, facing: 'down' } },
    signs: {},
    npcs: [
      { id: 'rocco', x: 3, y: 6, kind: 'hiker', facing: 'right',
        trainer: {
          flag: 'tr_rocco', name: 'Aprendiz ROCCO', range: 3,
          party: [['rubynx', 8], ['javaffe', 9]], prize: 180,
          intro: ['MASON me ensinou que uma boa defesa vence campeonatos.',
                  'Meus parceiros são como duas pedras furiosas. Veja!'],
          loseText: 'Minha defesa foi destruída!',
          after: ['Você quebrou a barreira. Poucos conseguem.',
                  'Mas MASON ataca ainda mais forte. Prepare-se!'],
        } },
      { id: 'mason', x: 5, y: 1, kind: 'leader', facing: 'down', special: 'leader',
        trainer: {
          flag: 'tr_mason', name: 'Líder MASON', range: 0,
          party: [['phavion', 10], ['python', 12]], prize: 1300, badge: true,
          intro: ['Então você venceu ROCCO? Sou MASON. Trabalho com pedras e adoro batalhas.',
                  'Minha equipe é dura como as montanhas! Tente me derrotar!'],
          loseText: 'Belo golpe... a muralha caiu.',
          after: ['Receba a INSÍGNIA DE GRANITO. Você mereceu!',
                  'O mundo além desta cidade é imenso. Vá explorar!'],
        } },
    ],
  },
};
