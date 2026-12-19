/* DSMON RPG — 7 capítulos, regiões e interiores da expansão. */
Object.assign(MAPS, {
  "route2": {
    "name": "TRILHA DAS VARIÁVEIS",
    "outdoor": true,
    "rows": [
      "TTTTTTTTT::TTTTTTTTT",
      "T........::........T",
      "T.tt..t..::...t....T",
      "T.ts:tt..::....:t..T",
      "T...:t...::..t.:...T",
      "T.::::::::::::::::.T",
      "T.Wt:t...::....:.t.T",
      "T...:tt:.::....:...T",
      "T.tt:t...::..t.:tt.T",
      "T.tt:.t..::..Wt:.t.T",
      "T.:s::::::::::::::.T",
      "T.tt:.t..::..tt:.t.T",
      "T.t.:....::.:t.:t..T",
      "T.t.:tt..::....:tt.T",
      "T...:t...::..Wt:tt.T",
      "T.::::::::::::::::.T",
      "T.t.:tt..::....:...T",
      "T.tt:t...::...t:t..T",
      "T.t.:....::..t.:t..T",
      "T.tt.t...::..t.t.t.T",
      "T........::........T",
      "TTTTTTTTT::TTTTTTTTT"
    ],
    "links": {
      "up": "algoritmia",
      "down": "stonegate"
    },
    "warps": {},
    "signs": {
      "3,3": "TRILHA DAS VARIÁVEIS\nUm caminho onde as variáveis mudam de valor.",
      "3,10": "__treasure__route2:greatball:1"
    },
    "npcs": [
      {
        "id": "route2_tr_0",
        "x": 7,
        "y": 7,
        "kind": "scout",
        "facing": "down",
        "trainer": {
          "flag": "tr_route2_0",
          "name": "Explorador NOVA",
          "range": 2,
          "party": [
            [
              "pythos",
              7
            ],
            [
              "phplume",
              9
            ]
          ],
          "prize": 153,
          "intro": [
            "Aqui em TRILHA DAS VARIÁVEIS, cada passo é uma prova.",
            "Vamos descobrir o que sua equipe sabe fazer!"
          ],
          "loseText": "Você dominou a batalha!",
          "after": [
            "Continue treinando. Os próximos desafios serão maiores."
          ]
        }
      },
      {
        "id": "route2_tr_1",
        "x": 12,
        "y": 12,
        "kind": "hiker",
        "facing": "down",
        "trainer": {
          "flag": "tr_route2_1",
          "name": "Patrulheiro NOVA",
          "range": 2,
          "party": [
            [
              "phplume",
              7
            ],
            [
              "rubynx",
              9
            ]
          ],
          "prize": 153,
          "intro": [
            "Aqui em TRILHA DAS VARIÁVEIS, cada passo é uma prova.",
            "Vamos descobrir o que sua equipe sabe fazer!"
          ],
          "loseText": "Você dominou a batalha!",
          "after": [
            "Continue treinando. Os próximos desafios serão maiores."
          ]
        }
      }
    ],
    "encounters": {
      "rate": 0.13,
      "levels": [
        6,
        12
      ],
      "table": [
        [
          "pythos",
          25
        ],
        [
          "phplume",
          25
        ],
        [
          "rubynx",
          25
        ]
      ]
    }
  },
  "floresta": {
    "name": "FLORESTA DOS ALGORITMOS",
    "outdoor": true,
    "rows": [
      "TTTTTTTTT::TTTTTTTTT",
      "T........::........T",
      "T...t.t..::..tt.t..T",
      "T.Ts:tT..::..t.:Tt.T",
      "T..t:....::..Tt:t..T",
      "T.::::::::::::::::.T",
      "T.Ttt.t..::..ttT...T",
      "T.tT:.t:.::....:T..T",
      "T...:.t..::....:.t.T",
      "T.t.:.T..::..t.:tt.T",
      "T.Ds:s::::::::::::.T",
      "T.tTt.t..::..tt....T",
      "T...:T...::.:.t:.T.T",
      "T...:tt..::...T:t..T",
      "T.Tt:Tt..::..tt:tt.T",
      "T.::::::::::::::::.T",
      "T..t.tT..::..tTtt..T",
      "T.t.:T...::..tt:Tt.T",
      "T..t:.t..::...t:tt.T",
      "T.tt.Tt..::..ttt.T.T",
      "T........::........T",
      "TTTTTTTTT::TTTTTTTTT"
    ],
    "links": {
      "up": "algoritmia",
      "down": "route2"
    },
    "warps": {
      "2,10": {
        "map": "hollow",
        "x": 6,
        "y": 9,
        "facing": "up"
      }
    },
    "signs": {
      "3,3": "FLORESTA DOS ALGORITMOS\nO código da natureza cresce em silêncio.",
      "3,10": "__treasure__floresta:greatball:1",
      "5,10": "__quest__forest_key",
      "1,10": "ENTRADA SECRETA\nPreste atenção aos caminhos laterais."
    },
    "npcs": [
      {
        "id": "floresta_tr_0",
        "x": 7,
        "y": 7,
        "kind": "scout",
        "facing": "down",
        "trainer": {
          "flag": "tr_floresta_0",
          "name": "Explorador RAFA",
          "range": 2,
          "party": [
            [
              "pythos",
              10
            ],
            [
              "codewisp",
              12
            ]
          ],
          "prize": 204,
          "intro": [
            "Aqui em FLORESTA DOS ALGORITMOS, cada passo é uma prova.",
            "Vamos descobrir o que sua equipe sabe fazer!"
          ],
          "loseText": "Você dominou a batalha!",
          "after": [
            "Continue treinando. Os próximos desafios serão maiores."
          ]
        }
      },
      {
        "id": "floresta_tr_1",
        "x": 12,
        "y": 12,
        "kind": "hiker",
        "facing": "down",
        "trainer": {
          "flag": "tr_floresta_1",
          "name": "Patrulheiro RAFA",
          "range": 2,
          "party": [
            [
              "codewisp",
              10
            ],
            [
              "phplume",
              12
            ]
          ],
          "prize": 204,
          "intro": [
            "Aqui em FLORESTA DOS ALGORITMOS, cada passo é uma prova.",
            "Vamos descobrir o que sua equipe sabe fazer!"
          ],
          "loseText": "Você dominou a batalha!",
          "after": [
            "Continue treinando. Os próximos desafios serão maiores."
          ]
        }
      }
    ],
    "encounters": {
      "rate": 0.17,
      "levels": [
        9,
        15
      ],
      "table": [
        [
          "pythos",
          25
        ],
        [
          "codewisp",
          25
        ],
        [
          "phplume",
          25
        ]
      ]
    }
  },
  "center_algoritmia": {
    "name": "CENTRO CENTRO VILA ALGORITMIA",
    "rows": [
      "wwwwwwwwwwww",
      "w__________w",
      "w__________w",
      "w__________w",
      "w__________w",
      "w__________w",
      "w__________w",
      "w__________w",
      "w__________w",
      "w__________w",
      "w_____m____w",
      "wwwwwwwwwwww"
    ],
    "warps": {
      "6,10": {
        "map": "algoritmia",
        "x": 4,
        "y": 8,
        "facing": "down"
      }
    },
    "signs": {},
    "npcs": [
      {
        "id": "nurse_CENTRO VILA ALGORITMIA",
        "x": 6,
        "y": 2,
        "kind": "nurse",
        "facing": "down",
        "special": "nurse"
      }
    ]
  },
  "shop_algoritmia": {
    "name": "LOJA LOJA VILA ALGORITMIA",
    "rows": [
      "wwwwwwwwwwww",
      "w__________w",
      "w__________w",
      "w__________w",
      "w__________w",
      "w__________w",
      "w__________w",
      "w__________w",
      "w__________w",
      "w__________w",
      "w_____m____w",
      "wwwwwwwwwwww"
    ],
    "warps": {
      "6,10": {
        "map": "algoritmia",
        "x": 15,
        "y": 14,
        "facing": "down"
      }
    },
    "signs": {},
    "npcs": [
      {
        "id": "shop_LOJA VILA ALGORITMIA",
        "x": 6,
        "y": 2,
        "kind": "clerk",
        "facing": "down",
        "special": "shop"
      }
    ]
  },
  "gym_algoritmia": {
    "name": "GINÁSIO GINÁSIO VILA ALGORITMIA",
    "rows": [
      "wwwwwwwwwwww",
      "w__________w",
      "w__________w",
      "w__________w",
      "w__O____O__w",
      "w__________w",
      "w__________w",
      "w__O____O__w",
      "w__________w",
      "w__________w",
      "w_____m____w",
      "wwwwwwwwwwww"
    ],
    "warps": {
      "6,10": {
        "map": "algoritmia",
        "x": 10,
        "y": 8,
        "facing": "down"
      }
    },
    "signs": {},
    "npcs": [
      {
        "id": "junior_algoritmia",
        "x": 4,
        "y": 5,
        "kind": "hiker",
        "facing": "down",
        "trainer": {
          "flag": "tr_apprentice_algoritmia",
          "name": "Aprendiz de LIA",
          "range": 2,
          "party": [
            [
              "phplume",
              14
            ]
          ],
          "prize": 255,
          "intro": [
            "APRENDIZ: O ginásio de LIA não é fácil!"
          ],
          "loseText": "Muito bem! Continue em frente.",
          "after": [
            "A estratégia certa faz toda a diferença."
          ]
        }
      },
      {
        "id": "leader_algoritmia",
        "x": 6,
        "y": 2,
        "kind": "leader_algoritmia",
        "facing": "down",
        "trainer": {
          "flag": "tr_gym_algoritmia",
          "name": "Líder LIA",
          "range": 0,
          "party": [
            [
              "phplume",
              15
            ],
            [
              "python",
              17
            ]
          ],
          "prize": 1275,
          "badgeName": "INSÍGNIA DE FOLHA",
          "badge": true,
          "intro": [
            "LIA: Você chegou ao meu ginásio.",
            "Mostre que sua equipe consegue superar este desafio!"
          ],
          "loseText": "Você venceu com estratégia.",
          "after": [
            "LIA: A Insígnia de FOLHA agora é sua!",
            "Cada vitória torna a próxima jornada possível."
          ]
        }
      }
    ]
  },
  "algoritmia": {
    "name": "VILA ALGORITMIA",
    "outdoor": true,
    "rows": [
      "TTTTTTTTT::TTTTTTTTT",
      "T...:....::....:...T",
      "T...:....::....:...T",
      "T..s:....::....:...T",
      "T...:....::....:...T",
      "T.rrrrr.rrrrr..:...T",
      "T:rrrrr:rrrrr::::::T",
      "T.wwDww.wwDww..:...T",
      "T...:....::....:...T",
      "T...:....::....:...T",
      "T...:....::....:...T",
      "T...:....::..rrrrr.T",
      "T...:....::..rrrrr.T",
      "T...:....::..wwDww.T",
      "T::s:::::::::::::s:T",
      "T...:....::....:...T",
      "T...:....::....:...T",
      "T...:..:.::....:...T",
      "T::::::::::::::::::T",
      "T...:....::....:...T",
      "T...:....::....:...T",
      "TTTTTTTTT::TTTTTTTTT"
    ],
    "links": {
      "up": "tunnel",
      "down": "floresta"
    },
    "warps": {
      "4,7": {
        "map": "center_algoritmia",
        "x": 6,
        "y": 9,
        "facing": "up"
      },
      "15,13": {
        "map": "shop_algoritmia",
        "x": 6,
        "y": 9,
        "facing": "up"
      },
      "10,7": {
        "map": "gym_algoritmia",
        "x": 6,
        "y": 9,
        "facing": "up"
      }
    },
    "signs": {
      "3,3": "VILA ALGORITMIA\nA cidade de lógica, trilhas e escolhas.",
      "3,14": "CENTRO DSMON — Recuperação gratuita.",
      "17,14": "LOJA DSMON — Cápsulas e medicamentos."
    },
    "npcs": [
      {
        "id": "citizen_algoritmia",
        "x": 7,
        "y": 12,
        "kind": "villager",
        "facing": "left",
        "wander": true,
        "dialog": [
          "Bem-vindo a VILA ALGORITMIA.",
          "A cidade de lógica, trilhas e escolhas."
        ]
      },
      {
        "id": "guide_algoritmia",
        "x": 13,
        "y": 17,
        "kind": "villager2",
        "facing": "up",
        "dialog": [
          "GUIA: Aqui, suas insígnias abrem novos caminhos.",
          "Consulte OBJETIVOS no menu para descobrir seu próximo passo."
        ]
      },
      {
        "id": "q_forest_key",
        "x": 7,
        "y": 17,
        "kind": "picnic",
        "facing": "left",
        "special": "quest"
      }
    ]
  },
  "tunnel": {
    "name": "TÚNEIS DA COMPILAÇÃO",
    "outdoor": true,
    "rows": [
      "TTTTTTTTT::TTTTTTTTT",
      "T........::........T",
      "T.O..t...::...O....T",
      "T.Os:....::..tO:.t.T",
      "T...:....::....:.t.T",
      "T.::::::::::::::::.T",
      "T.tt:.O..::...t:t..T",
      "T...:..:.::..tt:tt.T",
      "T..O:....::....:...T",
      "T...:t...::..OO:.O.T",
      "T.:s:s::::::::::::.T",
      "T.t.:.O..::...O:.t.T",
      "T...:....::.:O.:...T",
      "T...:....::....:O..T",
      "T.OO:....::..tt:...T",
      "T.::::::::::::::::.T",
      "T...:t...::....:O..T",
      "T.t.:.O..::....:.t.T",
      "T.Ot:.O..::....:...T",
      "T.ttt....::...O..t.T",
      "T........::........T",
      "TTTTTTTTT::TTTTTTTTT"
    ],
    "links": {
      "up": "databurgh",
      "down": "algoritmia"
    },
    "warps": {},
    "signs": {
      "3,3": "TÚNEIS DA COMPILAÇÃO\nUma rede de túneis antigos sob as montanhas.",
      "3,10": "__treasure__tunnel:greatball:1",
      "5,10": "__quest__tunnel_lamp"
    },
    "npcs": [
      {
        "id": "tunnel_tr_0",
        "x": 7,
        "y": 7,
        "kind": "scout",
        "facing": "down",
        "trainer": {
          "flag": "tr_tunnel_0",
          "name": "Explorador FABI",
          "range": 2,
          "party": [
            [
              "stackonix",
              17
            ],
            [
              "rubyxel",
              19
            ]
          ],
          "prize": 323,
          "intro": [
            "Aqui em TÚNEIS DA COMPILAÇÃO, cada passo é uma prova.",
            "Vamos descobrir o que sua equipe sabe fazer!"
          ],
          "loseText": "Você dominou a batalha!",
          "after": [
            "Continue treinando. Os próximos desafios serão maiores."
          ]
        }
      },
      {
        "id": "tunnel_tr_1",
        "x": 12,
        "y": 12,
        "kind": "hiker",
        "facing": "down",
        "trainer": {
          "flag": "tr_tunnel_1",
          "name": "Patrulheiro FABI",
          "range": 2,
          "party": [
            [
              "rubyxel",
              17
            ],
            [
              "python",
              19
            ]
          ],
          "prize": 323,
          "intro": [
            "Aqui em TÚNEIS DA COMPILAÇÃO, cada passo é uma prova.",
            "Vamos descobrir o que sua equipe sabe fazer!"
          ],
          "loseText": "Você dominou a batalha!",
          "after": [
            "Continue treinando. Os próximos desafios serão maiores."
          ]
        }
      }
    ],
    "encounters": {
      "rate": 0.13,
      "levels": [
        16,
        23
      ],
      "table": [
        [
          "stackonix",
          25
        ],
        [
          "rubyxel",
          25
        ],
        [
          "python",
          25
        ]
      ]
    }
  },
  "center_databurgh": {
    "name": "CENTRO CENTRO CIDADE DO BANCO DE DADOS",
    "rows": [
      "wwwwwwwwwwww",
      "w__________w",
      "w__________w",
      "w__________w",
      "w__________w",
      "w__________w",
      "w__________w",
      "w__________w",
      "w__________w",
      "w__________w",
      "w_____m____w",
      "wwwwwwwwwwww"
    ],
    "warps": {
      "6,10": {
        "map": "databurgh",
        "x": 4,
        "y": 8,
        "facing": "down"
      }
    },
    "signs": {},
    "npcs": [
      {
        "id": "nurse_CENTRO CIDADE DO BANCO DE DADOS",
        "x": 6,
        "y": 2,
        "kind": "nurse",
        "facing": "down",
        "special": "nurse"
      }
    ]
  },
  "shop_databurgh": {
    "name": "LOJA LOJA CIDADE DO BANCO DE DADOS",
    "rows": [
      "wwwwwwwwwwww",
      "w__________w",
      "w__________w",
      "w__________w",
      "w__________w",
      "w__________w",
      "w__________w",
      "w__________w",
      "w__________w",
      "w__________w",
      "w_____m____w",
      "wwwwwwwwwwww"
    ],
    "warps": {
      "6,10": {
        "map": "databurgh",
        "x": 15,
        "y": 14,
        "facing": "down"
      }
    },
    "signs": {},
    "npcs": [
      {
        "id": "shop_LOJA CIDADE DO BANCO DE DADOS",
        "x": 6,
        "y": 2,
        "kind": "clerk",
        "facing": "down",
        "special": "shop"
      }
    ]
  },
  "gym_databurgh": {
    "name": "GINÁSIO GINÁSIO CIDADE DO BANCO DE DADOS",
    "rows": [
      "wwwwwwwwwwww",
      "w__________w",
      "w__________w",
      "w__________w",
      "w__O____O__w",
      "w__________w",
      "w__________w",
      "w__O____O__w",
      "w__________w",
      "w__________w",
      "w_____m____w",
      "wwwwwwwwwwww"
    ],
    "warps": {
      "6,10": {
        "map": "databurgh",
        "x": 10,
        "y": 8,
        "facing": "down"
      }
    },
    "signs": {},
    "npcs": [
      {
        "id": "junior_databurgh",
        "x": 4,
        "y": 5,
        "kind": "hiker",
        "facing": "down",
        "trainer": {
          "flag": "tr_apprentice_databurgh",
          "name": "Aprendiz de DANTE",
          "range": 2,
          "party": [
            [
              "stackonix",
              24
            ]
          ],
          "prize": 405,
          "intro": [
            "APRENDIZ: O ginásio de DANTE não é fácil!"
          ],
          "loseText": "Muito bem! Continue em frente.",
          "after": [
            "A estratégia certa faz toda a diferença."
          ]
        }
      },
      {
        "id": "leader_databurgh",
        "x": 6,
        "y": 2,
        "kind": "leader_databurgh",
        "facing": "down",
        "trainer": {
          "flag": "tr_gym_databurgh",
          "name": "Líder DANTE",
          "range": 0,
          "party": [
            [
              "stackonix",
              25
            ],
            [
              "stackonix",
              27
            ]
          ],
          "prize": 2025,
          "badgeName": "INSÍGNIA DE DADOS",
          "badge": true,
          "intro": [
            "DANTE: Você chegou ao meu ginásio.",
            "Mostre que sua equipe consegue superar este desafio!"
          ],
          "loseText": "Você venceu com estratégia.",
          "after": [
            "DANTE: A Insígnia de DADOS agora é sua!",
            "Cada vitória torna a próxima jornada possível."
          ]
        }
      }
    ]
  },
  "databurgh": {
    "name": "CIDADE DO BANCO DE DADOS",
    "outdoor": true,
    "rows": [
      "TTTTTTTTT::TTTTTTTTT",
      "T...:....::....:...T",
      "T...:....::....:...T",
      "T..s:....::....:...T",
      "T...:....::....:...T",
      "T.rrrrr.rrrrr..:...T",
      "T:rrrrr:rrrrr::::::T",
      "T.wwDww.wwDww..:...T",
      "T...:....::....:...T",
      "T...:....::....:...T",
      "T...:....::....:...T",
      "T...:....::..rrrrr.T",
      "T...:....::..rrrrr.T",
      "T...:....::..wwDww.T",
      "T::s:::::::::::::s:T",
      "T...:....::....:...T",
      "T...:....::....:...T",
      "T...:..:.::....:...T",
      "T::::::::::::::::::T",
      "T...:....::....:...T",
      "T...:....::....:...T",
      "TTTTTTTTT::TTTTTTTTT"
    ],
    "links": {
      "up": "cryptpath",
      "down": "tunnel"
    },
    "warps": {
      "4,7": {
        "map": "center_databurgh",
        "x": 6,
        "y": 9,
        "facing": "up"
      },
      "15,13": {
        "map": "shop_databurgh",
        "x": 6,
        "y": 9,
        "facing": "up"
      },
      "10,7": {
        "map": "gym_databurgh",
        "x": 6,
        "y": 9,
        "facing": "up"
      }
    },
    "signs": {
      "3,3": "CIDADE DO BANCO DE DADOS\nTudo deixa registros nesta cidade.",
      "3,14": "CENTRO DSMON — Recuperação gratuita.",
      "17,14": "LOJA DSMON — Cápsulas e medicamentos."
    },
    "npcs": [
      {
        "id": "citizen_databurgh",
        "x": 7,
        "y": 12,
        "kind": "villager",
        "facing": "left",
        "wander": true,
        "dialog": [
          "Bem-vindo a CIDADE DO BANCO DE DADOS.",
          "Tudo deixa registros nesta cidade."
        ]
      },
      {
        "id": "guide_databurgh",
        "x": 13,
        "y": 17,
        "kind": "villager2",
        "facing": "up",
        "dialog": [
          "GUIA: Aqui, suas insígnias abrem novos caminhos.",
          "Consulte OBJETIVOS no menu para descobrir seu próximo passo."
        ]
      },
      {
        "id": "q_tunnel_lamp",
        "x": 7,
        "y": 17,
        "kind": "picnic",
        "facing": "left",
        "special": "quest"
      }
    ]
  },
  "cryptpath": {
    "name": "PASSAGEM CRIPTOGRAFADA",
    "outdoor": true,
    "rows": [
      "TTTTTTTTT::TTTTTTTTT",
      "T........::........T",
      "T.tt..t..::..t.t...T",
      "T.ts:....::..tt:...T",
      "T.t.:tt..::..Ot:t..T",
      "T.::::::::::::::::.T",
      "T.Ot:....::...t:.O.T",
      "T...:.t:.::..tO:t..T",
      "T.O.:.t..::....:Ot.T",
      "T.tt:.O..::....:...T",
      "T.:s:s::::::::::::.T",
      "T...:Ot..::..tO:...T",
      "T..t:.O..::.:t.:...T",
      "T.tt:O...::..t.:...T",
      "T...:....::..Ot:t..T",
      "T.::::::::::::::::.T",
      "T.t.:....::..tt:.O.T",
      "T.tt:O...::..O.:...T",
      "T...:....::..tO:t..T",
      "T..O..O..::..tO....T",
      "T........::........T",
      "TTTTTTTTT::TTTTTTTTT"
    ],
    "links": {
      "up": "cifraria",
      "down": "databurgh"
    },
    "warps": {},
    "signs": {
      "3,3": "PASSAGEM CRIPTOGRAFADA\nTreinadores desafiam os viajantes desta passagem.",
      "3,10": "__treasure__cryptpath:greatball:1",
      "5,10": "__quest__cipher_page"
    },
    "npcs": [
      {
        "id": "cryptpath_tr_0",
        "x": 7,
        "y": 7,
        "kind": "scout",
        "facing": "down",
        "trainer": {
          "flag": "tr_cryptpath_0",
          "name": "Explorador ÍRIS",
          "range": 2,
          "party": [
            [
              "codewisp",
              24
            ],
            [
              "python",
              26
            ]
          ],
          "prize": 442,
          "intro": [
            "Aqui em PASSAGEM CRIPTOGRAFADA, cada passo é uma prova.",
            "Vamos descobrir o que sua equipe sabe fazer!"
          ],
          "loseText": "Você dominou a batalha!",
          "after": [
            "Continue treinando. Os próximos desafios serão maiores."
          ]
        }
      },
      {
        "id": "cryptpath_tr_1",
        "x": 12,
        "y": 12,
        "kind": "hiker",
        "facing": "down",
        "trainer": {
          "flag": "tr_cryptpath_1",
          "name": "Patrulheiro ÍRIS",
          "range": 2,
          "party": [
            [
              "python",
              24
            ],
            [
              "python",
              26
            ]
          ],
          "prize": 442,
          "intro": [
            "Aqui em PASSAGEM CRIPTOGRAFADA, cada passo é uma prova.",
            "Vamos descobrir o que sua equipe sabe fazer!"
          ],
          "loseText": "Você dominou a batalha!",
          "after": [
            "Continue treinando. Os próximos desafios serão maiores."
          ]
        }
      }
    ],
    "encounters": {
      "rate": 0.13,
      "levels": [
        23,
        30
      ],
      "table": [
        [
          "codewisp",
          25
        ],
        [
          "python",
          25
        ],
        [
          "python",
          25
        ]
      ]
    }
  },
  "center_cifraria": {
    "name": "CENTRO CENTRO CIDADE DA CIFRA",
    "rows": [
      "wwwwwwwwwwww",
      "w__________w",
      "w__________w",
      "w__________w",
      "w__________w",
      "w__________w",
      "w__________w",
      "w__________w",
      "w__________w",
      "w__________w",
      "w_____m____w",
      "wwwwwwwwwwww"
    ],
    "warps": {
      "6,10": {
        "map": "cifraria",
        "x": 4,
        "y": 8,
        "facing": "down"
      }
    },
    "signs": {},
    "npcs": [
      {
        "id": "nurse_CENTRO CIDADE DA CIFRA",
        "x": 6,
        "y": 2,
        "kind": "nurse",
        "facing": "down",
        "special": "nurse"
      }
    ]
  },
  "shop_cifraria": {
    "name": "LOJA LOJA CIDADE DA CIFRA",
    "rows": [
      "wwwwwwwwwwww",
      "w__________w",
      "w__________w",
      "w__________w",
      "w__________w",
      "w__________w",
      "w__________w",
      "w__________w",
      "w__________w",
      "w__________w",
      "w_____m____w",
      "wwwwwwwwwwww"
    ],
    "warps": {
      "6,10": {
        "map": "cifraria",
        "x": 15,
        "y": 14,
        "facing": "down"
      }
    },
    "signs": {},
    "npcs": [
      {
        "id": "shop_LOJA CIDADE DA CIFRA",
        "x": 6,
        "y": 2,
        "kind": "clerk",
        "facing": "down",
        "special": "shop"
      }
    ]
  },
  "gym_cifraria": {
    "name": "GINÁSIO GINÁSIO CIDADE DA CIFRA",
    "rows": [
      "wwwwwwwwwwww",
      "w__________w",
      "w__________w",
      "w__________w",
      "w__O____O__w",
      "w__________w",
      "w__________w",
      "w__O____O__w",
      "w__________w",
      "w__________w",
      "w_____m____w",
      "wwwwwwwwwwww"
    ],
    "warps": {
      "6,10": {
        "map": "cifraria",
        "x": 10,
        "y": 8,
        "facing": "down"
      }
    },
    "signs": {},
    "npcs": [
      {
        "id": "junior_cifraria",
        "x": 4,
        "y": 5,
        "kind": "hiker",
        "facing": "down",
        "trainer": {
          "flag": "tr_apprentice_cifraria",
          "name": "Aprendiz de VERA",
          "range": 2,
          "party": [
            [
              "codewisp",
              31
            ]
          ],
          "prize": 510,
          "intro": [
            "APRENDIZ: O ginásio de VERA não é fácil!"
          ],
          "loseText": "Muito bem! Continue em frente.",
          "after": [
            "A estratégia certa faz toda a diferença."
          ]
        }
      },
      {
        "id": "leader_cifraria",
        "x": 6,
        "y": 2,
        "kind": "leader_cifraria",
        "facing": "down",
        "trainer": {
          "flag": "tr_gym_cifraria",
          "name": "Líder VERA",
          "range": 0,
          "party": [
            [
              "codewisp",
              32
            ],
            [
              "rubyxel",
              34
            ]
          ],
          "prize": 2550,
          "badgeName": "INSÍGNIA DE CIFRA",
          "badge": true,
          "intro": [
            "VERA: Você chegou ao meu ginásio.",
            "Mostre que sua equipe consegue superar este desafio!"
          ],
          "loseText": "Você venceu com estratégia.",
          "after": [
            "VERA: A Insígnia de CIFRA agora é sua!",
            "Cada vitória torna a próxima jornada possível."
          ]
        }
      }
    ]
  },
  "cifraria": {
    "name": "CIDADE DA CIFRA",
    "outdoor": true,
    "rows": [
      "TTTTTTTTT::TTTTTTTTT",
      "T...:....::....:...T",
      "T...:....::....:...T",
      "T..s:....::....:...T",
      "T...:....::....:...T",
      "T.rrrrr.rrrrr..:...T",
      "T:rrrrr:rrrrr::::::T",
      "T.wwDww.wwDww..:...T",
      "T...:....::....:...T",
      "T...:....::....:...T",
      "T...:....::....:...T",
      "T...:....::..rrrrr.T",
      "T...:....::..rrrrr.T",
      "T...:....::..wwDww.T",
      "T::s:::::::::::::s:T",
      "T...:....::....:...T",
      "T...:....::....:...T",
      "T...:..:.::....:...T",
      "T::::::::::::::::::T",
      "T...:....::....:...T",
      "T...:....::....:...T",
      "TTTTTTTTT::TTTTTTTTT"
    ],
    "links": {
      "up": "coast",
      "down": "cryptpath"
    },
    "warps": {
      "4,7": {
        "map": "center_cifraria",
        "x": 6,
        "y": 9,
        "facing": "up"
      },
      "15,13": {
        "map": "shop_cifraria",
        "x": 6,
        "y": 9,
        "facing": "up"
      },
      "10,7": {
        "map": "gym_cifraria",
        "x": 6,
        "y": 9,
        "facing": "up"
      }
    },
    "signs": {
      "3,3": "CIDADE DA CIFRA\nNem todo segredo deve ser aberto.",
      "3,14": "CENTRO DSMON — Recuperação gratuita.",
      "17,14": "LOJA DSMON — Cápsulas e medicamentos."
    },
    "npcs": [
      {
        "id": "citizen_cifraria",
        "x": 7,
        "y": 12,
        "kind": "villager",
        "facing": "left",
        "wander": true,
        "dialog": [
          "Bem-vindo a CIDADE DA CIFRA.",
          "Nem todo segredo deve ser aberto."
        ]
      },
      {
        "id": "guide_cifraria",
        "x": 13,
        "y": 17,
        "kind": "villager2",
        "facing": "up",
        "dialog": [
          "GUIA: Aqui, suas insígnias abrem novos caminhos.",
          "Consulte OBJETIVOS no menu para descobrir seu próximo passo."
        ]
      },
      {
        "id": "q_cipher_page",
        "x": 7,
        "y": 17,
        "kind": "picnic",
        "facing": "left",
        "special": "quest"
      }
    ]
  },
  "coast": {
    "name": "COSTA DOS PROTOCOLOS",
    "outdoor": true,
    "rows": [
      "TTTTTTTTT::TTTTTTTTT",
      "T........::........T",
      "T..tttt..::........T",
      "T.ts:.t..::...t:.t.T",
      "T.tt:t...::...t:t..T",
      "T.::::::::::::::::.T",
      "T...:.t..::....:t..T",
      "T.t.:..:.::..tt:.t.T",
      "T..t:.t..::...t:tt.T",
      "T.tt:tt..::..tt:t..T",
      "T.:s:s::::::::::::.T",
      "T.t.:t...::....:Wt.T",
      "T.tt:....::.:.t:t..T",
      "T.t.:....::..t.:.t.T",
      "T..t:tt..::..t.:tt.T",
      "T.::::::::::::::::.T",
      "T..t:t...::...t:t..T",
      "T...:....::..tt:.t.T",
      "T.t.:t...::..t.:...T",
      "T...ttt..::..t.ttt.T",
      "T........::........T",
      "TTTTTTTTT::TTTTTTTTT"
    ],
    "links": {
      "up": "protocolia",
      "down": "cifraria"
    },
    "warps": {},
    "signs": {
      "3,3": "COSTA DOS PROTOCOLOS\nAs ondas carregam sinais distantes.",
      "3,10": "__treasure__coast:greatball:1",
      "5,10": "__quest__coast_signal"
    },
    "npcs": [
      {
        "id": "coast_tr_0",
        "x": 7,
        "y": 7,
        "kind": "scout",
        "facing": "down",
        "trainer": {
          "flag": "tr_coast_0",
          "name": "Explorador MAX",
          "range": 2,
          "party": [
            [
              "phavion",
              31
            ],
            [
              "scriptail",
              33
            ]
          ],
          "prize": 561,
          "intro": [
            "Aqui em COSTA DOS PROTOCOLOS, cada passo é uma prova.",
            "Vamos descobrir o que sua equipe sabe fazer!"
          ],
          "loseText": "Você dominou a batalha!",
          "after": [
            "Continue treinando. Os próximos desafios serão maiores."
          ]
        }
      },
      {
        "id": "coast_tr_1",
        "x": 12,
        "y": 12,
        "kind": "hiker",
        "facing": "down",
        "trainer": {
          "flag": "tr_coast_1",
          "name": "Patrulheiro MAX",
          "range": 2,
          "party": [
            [
              "scriptail",
              31
            ],
            [
              "pythos",
              33
            ]
          ],
          "prize": 561,
          "intro": [
            "Aqui em COSTA DOS PROTOCOLOS, cada passo é uma prova.",
            "Vamos descobrir o que sua equipe sabe fazer!"
          ],
          "loseText": "Você dominou a batalha!",
          "after": [
            "Continue treinando. Os próximos desafios serão maiores."
          ]
        }
      }
    ],
    "encounters": {
      "rate": 0.13,
      "levels": [
        30,
        37
      ],
      "table": [
        [
          "phavion",
          25
        ],
        [
          "scriptail",
          25
        ],
        [
          "pythos",
          25
        ]
      ]
    }
  },
  "center_protocolia": {
    "name": "CENTRO CENTRO PORTO PROTOCOLIA",
    "rows": [
      "wwwwwwwwwwww",
      "w__________w",
      "w__________w",
      "w__________w",
      "w__________w",
      "w__________w",
      "w__________w",
      "w__________w",
      "w__________w",
      "w__________w",
      "w_____m____w",
      "wwwwwwwwwwww"
    ],
    "warps": {
      "6,10": {
        "map": "protocolia",
        "x": 4,
        "y": 8,
        "facing": "down"
      }
    },
    "signs": {},
    "npcs": [
      {
        "id": "nurse_CENTRO PORTO PROTOCOLIA",
        "x": 6,
        "y": 2,
        "kind": "nurse",
        "facing": "down",
        "special": "nurse"
      }
    ]
  },
  "shop_protocolia": {
    "name": "LOJA LOJA PORTO PROTOCOLIA",
    "rows": [
      "wwwwwwwwwwww",
      "w__________w",
      "w__________w",
      "w__________w",
      "w__________w",
      "w__________w",
      "w__________w",
      "w__________w",
      "w__________w",
      "w__________w",
      "w_____m____w",
      "wwwwwwwwwwww"
    ],
    "warps": {
      "6,10": {
        "map": "protocolia",
        "x": 15,
        "y": 14,
        "facing": "down"
      }
    },
    "signs": {},
    "npcs": [
      {
        "id": "shop_LOJA PORTO PROTOCOLIA",
        "x": 6,
        "y": 2,
        "kind": "clerk",
        "facing": "down",
        "special": "shop"
      }
    ]
  },
  "gym_protocolia": {
    "name": "GINÁSIO GINÁSIO PORTO PROTOCOLIA",
    "rows": [
      "wwwwwwwwwwww",
      "w__________w",
      "w__________w",
      "w__________w",
      "w__O____O__w",
      "w__________w",
      "w__________w",
      "w__O____O__w",
      "w__________w",
      "w__________w",
      "w_____m____w",
      "wwwwwwwwwwww"
    ],
    "warps": {
      "6,10": {
        "map": "protocolia",
        "x": 10,
        "y": 8,
        "facing": "down"
      }
    },
    "signs": {},
    "npcs": [
      {
        "id": "junior_protocolia",
        "x": 4,
        "y": 5,
        "kind": "hiker",
        "facing": "down",
        "trainer": {
          "flag": "tr_apprentice_protocolia",
          "name": "Aprendiz de MARINA",
          "range": 2,
          "party": [
            [
              "phavion",
              38
            ]
          ],
          "prize": 615,
          "intro": [
            "APRENDIZ: O ginásio de MARINA não é fácil!"
          ],
          "loseText": "Muito bem! Continue em frente.",
          "after": [
            "A estratégia certa faz toda a diferença."
          ]
        }
      },
      {
        "id": "leader_protocolia",
        "x": 6,
        "y": 2,
        "kind": "leader_protocolia",
        "facing": "down",
        "trainer": {
          "flag": "tr_gym_protocolia",
          "name": "Líder MARINA",
          "range": 0,
          "party": [
            [
              "phavion",
              39
            ],
            [
              "scriptail",
              41
            ]
          ],
          "prize": 3075,
          "badgeName": "INSÍGNIA DE ONDA",
          "badge": true,
          "intro": [
            "MARINA: Você chegou ao meu ginásio.",
            "Mostre que sua equipe consegue superar este desafio!"
          ],
          "loseText": "Você venceu com estratégia.",
          "after": [
            "MARINA: A Insígnia de ONDA agora é sua!",
            "Cada vitória torna a próxima jornada possível."
          ]
        }
      }
    ]
  },
  "protocolia": {
    "name": "PORTO PROTOCOLIA",
    "outdoor": true,
    "rows": [
      "TTTTTTTTT::TTTTTTTTT",
      "T...:....::....:...T",
      "T...:....::....:...T",
      "T..s:....::....:...T",
      "T...:....::....:...T",
      "T.rrrrr.rrrrr..:...T",
      "T:rrrrr:rrrrr::::::T",
      "T.wwDww.wwDww..:...T",
      "T...:....::....:...T",
      "T...:....::....:...T",
      "T...:....::....:...T",
      "T...:....::..rrrrr.T",
      "T...:....::..rrrrr.T",
      "T...:....::..wwDww.T",
      "T::s:::::::::::::s:T",
      "T...:....::....:...T",
      "T...:....::....:...T",
      "T...:..:.::....:...T",
      "T::::::::::::::::::T",
      "T...:....::....:...T",
      "T...:....::....:...T",
      "TTTTTTTTT::TTTTTTTTT"
    ],
    "links": {
      "up": "coralroute",
      "down": "coast"
    },
    "warps": {
      "4,7": {
        "map": "center_protocolia",
        "x": 6,
        "y": 9,
        "facing": "up"
      },
      "15,13": {
        "map": "shop_protocolia",
        "x": 6,
        "y": 9,
        "facing": "up"
      },
      "10,7": {
        "map": "gym_protocolia",
        "x": 6,
        "y": 9,
        "facing": "up"
      }
    },
    "signs": {
      "3,3": "PORTO PROTOCOLIA\nOs navegadores daqui conhecem cada sinal.",
      "3,14": "CENTRO DSMON — Recuperação gratuita.",
      "17,14": "LOJA DSMON — Cápsulas e medicamentos."
    },
    "npcs": [
      {
        "id": "citizen_protocolia",
        "x": 7,
        "y": 12,
        "kind": "villager",
        "facing": "left",
        "wander": true,
        "dialog": [
          "Bem-vindo a PORTO PROTOCOLIA.",
          "Os navegadores daqui conhecem cada sinal."
        ]
      },
      {
        "id": "guide_protocolia",
        "x": 13,
        "y": 17,
        "kind": "villager2",
        "facing": "up",
        "dialog": [
          "GUIA: Aqui, suas insígnias abrem novos caminhos.",
          "Consulte OBJETIVOS no menu para descobrir seu próximo passo."
        ]
      },
      {
        "id": "q_coast_signal",
        "x": 7,
        "y": 17,
        "kind": "picnic",
        "facing": "left",
        "special": "quest"
      }
    ]
  },
  "coralroute": {
    "name": "ROTA DAS MARÉS DIGITAIS",
    "outdoor": true,
    "rows": [
      "TTTTTTTTT::TTTTTTTTT",
      "T........::........T",
      "T.....t..::..t.....T",
      "T.ts:tt..::..t.:t..T",
      "T..t:tt..::...t:.t.T",
      "T.::::::::::::::::.T",
      "T..t:.t..::..Wt:tt.T",
      "T.tW:t.:.::..t.:...T",
      "T..t:.t..::...t:tt.T",
      "T.tt:t...::..t.:.t.T",
      "T.:s:s::::::::::::.T",
      "T.t.:W...::..Wt:W..T",
      "T.tt:t...::.:..:Wt.T",
      "T..t:....::...t:...T",
      "T.t.:tt..::...t:...T",
      "T.::::::::::::::::.T",
      "T.t.:tt..::..W.:...T",
      "T..t:.t..::....:.t.T",
      "T.t.:tt..::..tW:...T",
      "T.t......::.....t..T",
      "T........::........T",
      "TTTTTTTTT::TTTTTTTTT"
    ],
    "links": {
      "up": "portos",
      "down": "protocolia"
    },
    "warps": {},
    "signs": {
      "3,3": "ROTA DAS MARÉS DIGITAIS\nPontes de dados atravessam a água.",
      "3,10": "__treasure__coralroute:greatball:1",
      "5,10": "__quest__coral_map"
    },
    "npcs": [
      {
        "id": "coralroute_tr_0",
        "x": 7,
        "y": 7,
        "kind": "scout",
        "facing": "down",
        "trainer": {
          "flag": "tr_coralroute_0",
          "name": "Explorador RAFA",
          "range": 2,
          "party": [
            [
              "phavion",
              38
            ],
            [
              "codewisp",
              40
            ]
          ],
          "prize": 680,
          "intro": [
            "Aqui em ROTA DAS MARÉS DIGITAIS, cada passo é uma prova.",
            "Vamos descobrir o que sua equipe sabe fazer!"
          ],
          "loseText": "Você dominou a batalha!",
          "after": [
            "Continue treinando. Os próximos desafios serão maiores."
          ]
        }
      },
      {
        "id": "coralroute_tr_1",
        "x": 12,
        "y": 12,
        "kind": "hiker",
        "facing": "down",
        "trainer": {
          "flag": "tr_coralroute_1",
          "name": "Patrulheiro RAFA",
          "range": 2,
          "party": [
            [
              "codewisp",
              38
            ],
            [
              "python",
              40
            ]
          ],
          "prize": 680,
          "intro": [
            "Aqui em ROTA DAS MARÉS DIGITAIS, cada passo é uma prova.",
            "Vamos descobrir o que sua equipe sabe fazer!"
          ],
          "loseText": "Você dominou a batalha!",
          "after": [
            "Continue treinando. Os próximos desafios serão maiores."
          ]
        }
      }
    ],
    "encounters": {
      "rate": 0.13,
      "levels": [
        37,
        44
      ],
      "table": [
        [
          "phavion",
          25
        ],
        [
          "codewisp",
          25
        ],
        [
          "python",
          25
        ]
      ]
    }
  },
  "center_portos": {
    "name": "CENTRO CENTRO CIDADE DOS SERVIDORES",
    "rows": [
      "wwwwwwwwwwww",
      "w__________w",
      "w__________w",
      "w__________w",
      "w__________w",
      "w__________w",
      "w__________w",
      "w__________w",
      "w__________w",
      "w__________w",
      "w_____m____w",
      "wwwwwwwwwwww"
    ],
    "warps": {
      "6,10": {
        "map": "portos",
        "x": 4,
        "y": 8,
        "facing": "down"
      }
    },
    "signs": {},
    "npcs": [
      {
        "id": "nurse_CENTRO CIDADE DOS SERVIDORES",
        "x": 6,
        "y": 2,
        "kind": "nurse",
        "facing": "down",
        "special": "nurse"
      }
    ]
  },
  "shop_portos": {
    "name": "LOJA LOJA CIDADE DOS SERVIDORES",
    "rows": [
      "wwwwwwwwwwww",
      "w__________w",
      "w__________w",
      "w__________w",
      "w__________w",
      "w__________w",
      "w__________w",
      "w__________w",
      "w__________w",
      "w__________w",
      "w_____m____w",
      "wwwwwwwwwwww"
    ],
    "warps": {
      "6,10": {
        "map": "portos",
        "x": 15,
        "y": 14,
        "facing": "down"
      }
    },
    "signs": {},
    "npcs": [
      {
        "id": "shop_LOJA CIDADE DOS SERVIDORES",
        "x": 6,
        "y": 2,
        "kind": "clerk",
        "facing": "down",
        "special": "shop"
      }
    ]
  },
  "gym_portos": {
    "name": "GINÁSIO GINÁSIO CIDADE DOS SERVIDORES",
    "rows": [
      "wwwwwwwwwwww",
      "w__________w",
      "w__________w",
      "w__________w",
      "w__O____O__w",
      "w__________w",
      "w__________w",
      "w__O____O__w",
      "w__________w",
      "w__________w",
      "w_____m____w",
      "wwwwwwwwwwww"
    ],
    "warps": {
      "6,10": {
        "map": "portos",
        "x": 10,
        "y": 8,
        "facing": "down"
      }
    },
    "signs": {},
    "npcs": [
      {
        "id": "junior_portos",
        "x": 4,
        "y": 5,
        "kind": "hiker",
        "facing": "down",
        "trainer": {
          "flag": "tr_apprentice_portos",
          "name": "Aprendiz de CAIO",
          "range": 2,
          "party": [
            [
              "stackonix",
              45
            ]
          ],
          "prize": 720,
          "intro": [
            "APRENDIZ: O ginásio de CAIO não é fácil!"
          ],
          "loseText": "Muito bem! Continue em frente.",
          "after": [
            "A estratégia certa faz toda a diferença."
          ]
        }
      },
      {
        "id": "leader_portos",
        "x": 6,
        "y": 2,
        "kind": "leader_portos",
        "facing": "down",
        "trainer": {
          "flag": "tr_gym_portos",
          "name": "Líder CAIO",
          "range": 0,
          "party": [
            [
              "stackonix",
              46
            ],
            [
              "python",
              48
            ]
          ],
          "prize": 3600,
          "badgeName": "INSÍGNIA DE SERVIDOR",
          "badge": true,
          "intro": [
            "CAIO: Você chegou ao meu ginásio.",
            "Mostre que sua equipe consegue superar este desafio!"
          ],
          "loseText": "Você venceu com estratégia.",
          "after": [
            "CAIO: A Insígnia de SERVIDOR agora é sua!",
            "Cada vitória torna a próxima jornada possível."
          ]
        }
      }
    ]
  },
  "portos": {
    "name": "CIDADE DOS SERVIDORES",
    "outdoor": true,
    "rows": [
      "TTTTTTTTT::TTTTTTTTT",
      "T...:....::....:...T",
      "T...:....::....:...T",
      "T..s:....::....:...T",
      "T...:....::....:...T",
      "T.rrrrr.rrrrr..:...T",
      "T:rrrrr:rrrrr::::::T",
      "T.wwDww.wwDww..:...T",
      "T...:....::....:...T",
      "T...:....::....:...T",
      "T...:....::....:...T",
      "T...:....::..rrrrr.T",
      "T...:....::..rrrrr.T",
      "T...:....::..wwDww.T",
      "T::s:::::::::::::s:T",
      "T...:....::....:...T",
      "T...:....::....:...T",
      "T...:..:.::....:...T",
      "T::::::::::::::::::T",
      "T...:....::....:...T",
      "T...:....::....:...T",
      "TTTTTTTTT::TTTTTTTTT"
    ],
    "links": {
      "up": "corepath",
      "down": "coralroute"
    },
    "warps": {
      "4,7": {
        "map": "center_portos",
        "x": 6,
        "y": 9,
        "facing": "up"
      },
      "15,13": {
        "map": "shop_portos",
        "x": 6,
        "y": 9,
        "facing": "up"
      },
      "10,7": {
        "map": "gym_portos",
        "x": 6,
        "y": 9,
        "facing": "up"
      }
    },
    "signs": {
      "3,3": "CIDADE DOS SERVIDORES\nInfraestrutura, coragem e resistência.",
      "3,14": "CENTRO DSMON — Recuperação gratuita.",
      "17,14": "LOJA DSMON — Cápsulas e medicamentos."
    },
    "npcs": [
      {
        "id": "citizen_portos",
        "x": 7,
        "y": 12,
        "kind": "villager",
        "facing": "left",
        "wander": true,
        "dialog": [
          "Bem-vindo a CIDADE DOS SERVIDORES.",
          "Infraestrutura, coragem e resistência."
        ]
      },
      {
        "id": "guide_portos",
        "x": 13,
        "y": 17,
        "kind": "villager2",
        "facing": "up",
        "dialog": [
          "GUIA: Aqui, suas insígnias abrem novos caminhos.",
          "Consulte OBJETIVOS no menu para descobrir seu próximo passo."
        ]
      },
      {
        "id": "q_coral_map",
        "x": 7,
        "y": 17,
        "kind": "picnic",
        "facing": "left",
        "special": "quest"
      }
    ]
  },
  "corepath": {
    "name": "ACESSO AO NÚCLEO",
    "outdoor": true,
    "rows": [
      "TTTTTTTTT::TTTTTTTTT",
      "T........::........T",
      "T.O.O....::..Ott...T",
      "T.Os:.t..::..t.:...T",
      "T..t:.t..::..Ot:t..T",
      "T.::::::::::::::::.T",
      "T..t:....::....:.O.T",
      "T.tt:Ot:.::..O.:...T",
      "T.O.:tt..::..O.:t..T",
      "T.t.:tt..::....:tt.T",
      "T.Ds:s::::::::::::.T",
      "T.t.:tt..::....:...T",
      "T.t.:....::.:t.:...T",
      "T.tO:.O..::...t:...T",
      "T..t:t...::....:...T",
      "T.::::::::::::::::.T",
      "T.O.:....::...O:.t.T",
      "T.tt:t...::..OO:O..T",
      "T.tO:....::..O.:O..T",
      "T.t.OtO..::..t.Ot..T",
      "T........::........T",
      "TTTTTTTTT::TTTTTTTTT"
    ],
    "links": {
      "up": "nullbase",
      "down": "portos"
    },
    "warps": {
      "2,10": {
        "map": "vaultroom",
        "x": 6,
        "y": 9,
        "facing": "up"
      }
    },
    "signs": {
      "3,3": "ACESSO AO NÚCLEO\nUm sinal estranho domina a rede.",
      "3,10": "__treasure__corepath:greatball:1",
      "5,10": "__quest__core_fragment",
      "1,10": "ENTRADA SECRETA\nPreste atenção aos caminhos laterais."
    },
    "npcs": [
      {
        "id": "corepath_tr_0",
        "x": 7,
        "y": 7,
        "kind": "scout",
        "facing": "down",
        "trainer": {
          "flag": "tr_corepath_0",
          "name": "Explorador FABI",
          "range": 2,
          "party": [
            [
              "stackonix",
              46
            ],
            [
              "phyperion",
              48
            ]
          ],
          "prize": 816,
          "intro": [
            "Aqui em ACESSO AO NÚCLEO, cada passo é uma prova.",
            "Vamos descobrir o que sua equipe sabe fazer!"
          ],
          "loseText": "Você dominou a batalha!",
          "after": [
            "Continue treinando. Os próximos desafios serão maiores."
          ]
        }
      },
      {
        "id": "corepath_tr_1",
        "x": 12,
        "y": 12,
        "kind": "hiker",
        "facing": "down",
        "trainer": {
          "flag": "tr_corepath_1",
          "name": "Patrulheiro FABI",
          "range": 2,
          "party": [
            [
              "phyperion",
              46
            ],
            [
              "stackonix",
              48
            ]
          ],
          "prize": 816,
          "intro": [
            "Aqui em ACESSO AO NÚCLEO, cada passo é uma prova.",
            "Vamos descobrir o que sua equipe sabe fazer!"
          ],
          "loseText": "Você dominou a batalha!",
          "after": [
            "Continue treinando. Os próximos desafios serão maiores."
          ]
        }
      }
    ],
    "encounters": {
      "rate": 0.13,
      "levels": [
        45,
        51
      ],
      "table": [
        [
          "stackonix",
          25
        ],
        [
          "phyperion",
          25
        ],
        [
          "stackonix",
          25
        ]
      ]
    }
  },
  "nullbase": {
    "name": "FORTALEZA DA ORDEM NULL",
    "outdoor": true,
    "rows": [
      "TTTTTTTTT::TTTTTTTTT",
      "T........::........T",
      "T...t.O..::....t...T",
      "T..s:....::..t.:.t.T",
      "T...:....::..t.:...T",
      "T.::::::::::::::::.T",
      "T...:O...::..t.:...T",
      "T.O.:O.:.::....:...T",
      "T...:....::....:.O.T",
      "T...:.t..::...t:Ot.T",
      "T.:s::::::::::::::.T",
      "T.O.:tt..::...t:...T",
      "T...:....::.:..:...T",
      "T...:t...::..tO:...T",
      "T.Ot:.O..::..Ot:...T",
      "T.::::::::::::::::.T",
      "T.t.:....::..t.:t..T",
      "T.t.:....::....:...T",
      "T.O.:t...::...O:O..T",
      "T........::...O.t..T",
      "T........::........T",
      "TTTTTTTTT::TTTTTTTTT"
    ],
    "links": {
      "up": "kernelcity",
      "down": "corepath"
    },
    "warps": {},
    "signs": {
      "3,3": "FORTALEZA DA ORDEM NULL\nO ponto de origem da corrupção.",
      "3,10": "__treasure__nullbase:greatball:1"
    },
    "npcs": [
      {
        "id": "nullbase_tr_0",
        "x": 7,
        "y": 7,
        "kind": "scout",
        "facing": "down",
        "trainer": {
          "flag": "tr_nullbase_0",
          "name": "Explorador GUS",
          "range": 2,
          "party": [
            [
              "stackonix",
              49
            ],
            [
              "rubyrion",
              51
            ]
          ],
          "prize": 867,
          "intro": [
            "Aqui em FORTALEZA DA ORDEM NULL, cada passo é uma prova.",
            "Vamos descobrir o que sua equipe sabe fazer!"
          ],
          "loseText": "Você dominou a batalha!",
          "after": [
            "Continue treinando. Os próximos desafios serão maiores."
          ]
        }
      },
      {
        "id": "nullbase_tr_1",
        "x": 12,
        "y": 12,
        "kind": "hiker",
        "facing": "down",
        "trainer": {
          "flag": "tr_nullbase_1",
          "name": "Patrulheiro GUS",
          "range": 2,
          "party": [
            [
              "rubyrion",
              49
            ],
            [
              "python",
              51
            ]
          ],
          "prize": 867,
          "intro": [
            "Aqui em FORTALEZA DA ORDEM NULL, cada passo é uma prova.",
            "Vamos descobrir o que sua equipe sabe fazer!"
          ],
          "loseText": "Você dominou a batalha!",
          "after": [
            "Continue treinando. Os próximos desafios serão maiores."
          ]
        }
      },
      {
        "id": "null_commander",
        "x": 10,
        "y": 5,
        "kind": "leader",
        "facing": "down",
        "trainer": {
          "flag": "tr_null_boss",
          "name": "ARQUITETO NULL",
          "range": 0,
          "party": [
            [
              "stackonix",
              52
            ],
            [
              "codewisp",
              52
            ],
            [
              "rubyrion",
              55
            ]
          ],
          "prize": 6500,
          "intro": [
            "NULL: Os dados do mundo são imperfeitos.",
            "Vou reiniciar todo o sistema, mesmo que isso apague as memórias de todos!",
            "REX: Não vai conseguir! Estamos juntos nessa batalha."
          ],
          "loseText": "A rede... não pode...",
          "after": [
            "REX: Nós conseguimos! A memória do mundo está segura.",
            "NULL: Talvez eu tenha esquecido por que comecei..."
          ]
        }
      }
    ],
    "encounters": {
      "rate": 0.13,
      "levels": [
        48,
        54
      ],
      "table": [
        [
          "stackonix",
          25
        ],
        [
          "rubyrion",
          25
        ],
        [
          "python",
          25
        ]
      ]
    }
  },
  "center_kernelcity": {
    "name": "CENTRO CENTRO CIDADE DO KERNEL",
    "rows": [
      "wwwwwwwwwwww",
      "w__________w",
      "w__________w",
      "w__________w",
      "w__________w",
      "w__________w",
      "w__________w",
      "w__________w",
      "w__________w",
      "w__________w",
      "w_____m____w",
      "wwwwwwwwwwww"
    ],
    "warps": {
      "6,10": {
        "map": "kernelcity",
        "x": 4,
        "y": 8,
        "facing": "down"
      }
    },
    "signs": {},
    "npcs": [
      {
        "id": "nurse_CENTRO CIDADE DO KERNEL",
        "x": 6,
        "y": 2,
        "kind": "nurse",
        "facing": "down",
        "special": "nurse"
      }
    ]
  },
  "shop_kernelcity": {
    "name": "LOJA LOJA CIDADE DO KERNEL",
    "rows": [
      "wwwwwwwwwwww",
      "w__________w",
      "w__________w",
      "w__________w",
      "w__________w",
      "w__________w",
      "w__________w",
      "w__________w",
      "w__________w",
      "w__________w",
      "w_____m____w",
      "wwwwwwwwwwww"
    ],
    "warps": {
      "6,10": {
        "map": "kernelcity",
        "x": 15,
        "y": 14,
        "facing": "down"
      }
    },
    "signs": {},
    "npcs": [
      {
        "id": "shop_LOJA CIDADE DO KERNEL",
        "x": 6,
        "y": 2,
        "kind": "clerk",
        "facing": "down",
        "special": "shop"
      }
    ]
  },
  "gym_kernelcity": {
    "name": "GINÁSIO GINÁSIO CIDADE DO KERNEL",
    "rows": [
      "wwwwwwwwwwww",
      "w__________w",
      "w__________w",
      "w__________w",
      "w__O____O__w",
      "w__________w",
      "w__________w",
      "w__O____O__w",
      "w__________w",
      "w__________w",
      "w_____m____w",
      "wwwwwwwwwwww"
    ],
    "warps": {
      "6,10": {
        "map": "kernelcity",
        "x": 10,
        "y": 8,
        "facing": "down"
      }
    },
    "signs": {},
    "npcs": [
      {
        "id": "junior_kernelcity",
        "x": 4,
        "y": 5,
        "kind": "hiker",
        "facing": "down",
        "trainer": {
          "flag": "tr_apprentice_kernelcity",
          "name": "Aprendiz de IONA",
          "range": 2,
          "party": [
            [
              "pydra",
              53
            ]
          ],
          "prize": 840,
          "intro": [
            "APRENDIZ: O ginásio de IONA não é fácil!"
          ],
          "loseText": "Muito bem! Continue em frente.",
          "after": [
            "A estratégia certa faz toda a diferença."
          ]
        }
      },
      {
        "id": "leader_kernelcity",
        "x": 6,
        "y": 2,
        "kind": "leader_kernelcity",
        "facing": "down",
        "trainer": {
          "flag": "tr_gym_kernelcity",
          "name": "Líder IONA",
          "range": 0,
          "party": [
            [
              "pydra",
              54
            ],
            [
              "python",
              56
            ]
          ],
          "prize": 4200,
          "badgeName": "INSÍGNIA DE NÚCLEO",
          "badge": true,
          "intro": [
            "IONA: Você chegou ao meu ginásio.",
            "Mostre que sua equipe consegue superar este desafio!"
          ],
          "loseText": "Você venceu com estratégia.",
          "after": [
            "IONA: A Insígnia de NÚCLEO agora é sua!",
            "Cada vitória torna a próxima jornada possível."
          ]
        }
      }
    ]
  },
  "kernelcity": {
    "name": "CIDADE DO KERNEL",
    "outdoor": true,
    "rows": [
      "TTTTTTTTT::TTTTTTTTT",
      "T...:....::....:...T",
      "T...:....::....:...T",
      "T..s:....::....:...T",
      "T...:....::....:...T",
      "T.rrrrr.rrrrr..:...T",
      "T:rrrrr:rrrrr::::::T",
      "T.wwDww.wwDww..:...T",
      "T...:....::....:...T",
      "T...:....::....:...T",
      "T...:....::....:...T",
      "T...:....::..rrrrr.T",
      "T...:....::..rrrrr.T",
      "T...:....::..wwDww.T",
      "T::s:::::::::::::s:T",
      "T...:....::....:...T",
      "T...:....::....:...T",
      "T...:..:.::....:...T",
      "T::::::::::::::::::T",
      "T...:....::....:...T",
      "T...:....::....:...T",
      "TTTTTTTTT::TTTTTTTTT"
    ],
    "links": {
      "up": "finalroute",
      "down": "nullbase"
    },
    "warps": {
      "4,7": {
        "map": "center_kernelcity",
        "x": 6,
        "y": 9,
        "facing": "up"
      },
      "15,13": {
        "map": "shop_kernelcity",
        "x": 6,
        "y": 9,
        "facing": "up"
      },
      "10,7": {
        "map": "gym_kernelcity",
        "x": 6,
        "y": 9,
        "facing": "up"
      }
    },
    "signs": {
      "3,3": "CIDADE DO KERNEL\nO kernel governa o fluxo de energia.",
      "3,14": "CENTRO DSMON — Recuperação gratuita.",
      "17,14": "LOJA DSMON — Cápsulas e medicamentos."
    },
    "npcs": [
      {
        "id": "citizen_kernelcity",
        "x": 7,
        "y": 12,
        "kind": "villager",
        "facing": "left",
        "wander": true,
        "dialog": [
          "Bem-vindo a CIDADE DO KERNEL.",
          "O kernel governa o fluxo de energia."
        ]
      },
      {
        "id": "guide_kernelcity",
        "x": 13,
        "y": 17,
        "kind": "villager2",
        "facing": "up",
        "dialog": [
          "GUIA: Aqui, suas insígnias abrem novos caminhos.",
          "Consulte OBJETIVOS no menu para descobrir seu próximo passo."
        ]
      },
      {
        "id": "q_core_fragment",
        "x": 7,
        "y": 17,
        "kind": "picnic",
        "facing": "left",
        "special": "quest"
      }
    ]
  },
  "finalroute": {
    "name": "ESTRADA DOS COMPILADORES",
    "outdoor": true,
    "rows": [
      "TTTTTTTTT::TTTTTTTTT",
      "T........::........T",
      "T.tttt...::...t.t..T",
      "T..s:tW..::..t.:tt.T",
      "T.tt:.t..::...t:tW.T",
      "T.::::::::::::::::.T",
      "T.t.:.t..::..t.:Wt.T",
      "T..t:tt:.::....:...T",
      "T.Wt:.W..::....:.t.T",
      "T.tt:t...::..t.:...T",
      "T.:s::::::::::::::.T",
      "T..t:.t..::...t:.t.T",
      "T...:.t..::.:.t:W..T",
      "T..t:t...::..t.:tt.T",
      "T..W:W...::...t:t..T",
      "T.::::::::::::::::.T",
      "T.tt:t...::...t:tt.T",
      "T.tt:t...::..t.:.t.T",
      "T.tW:tt..::..t.:tt.T",
      "T.tW..t..::....tt..T",
      "T........::........T",
      "TTTTTTTTT::TTTTTTTTT"
    ],
    "links": {
      "up": "terminalcity",
      "down": "kernelcity"
    },
    "warps": {},
    "signs": {
      "3,3": "ESTRADA DOS COMPILADORES\nOs últimos desafios ficam cada vez maiores.",
      "3,10": "__treasure__finalroute:greatball:1"
    },
    "npcs": [
      {
        "id": "finalroute_tr_0",
        "x": 7,
        "y": 7,
        "kind": "scout",
        "facing": "down",
        "trainer": {
          "flag": "tr_finalroute_0",
          "name": "Explorador NEO",
          "range": 2,
          "party": [
            [
              "pydra",
              55
            ],
            [
              "rubyrion",
              57
            ]
          ],
          "prize": 969,
          "intro": [
            "Aqui em ESTRADA DOS COMPILADORES, cada passo é uma prova.",
            "Vamos descobrir o que sua equipe sabe fazer!"
          ],
          "loseText": "Você dominou a batalha!",
          "after": [
            "Continue treinando. Os próximos desafios serão maiores."
          ]
        }
      },
      {
        "id": "finalroute_tr_1",
        "x": 12,
        "y": 12,
        "kind": "hiker",
        "facing": "down",
        "trainer": {
          "flag": "tr_finalroute_1",
          "name": "Patrulheiro NEO",
          "range": 2,
          "party": [
            [
              "rubyrion",
              55
            ],
            [
              "codewisp",
              57
            ]
          ],
          "prize": 969,
          "intro": [
            "Aqui em ESTRADA DOS COMPILADORES, cada passo é uma prova.",
            "Vamos descobrir o que sua equipe sabe fazer!"
          ],
          "loseText": "Você dominou a batalha!",
          "after": [
            "Continue treinando. Os próximos desafios serão maiores."
          ]
        }
      }
    ],
    "encounters": {
      "rate": 0.13,
      "levels": [
        54,
        60
      ],
      "table": [
        [
          "pydra",
          25
        ],
        [
          "rubyrion",
          25
        ],
        [
          "codewisp",
          25
        ]
      ]
    }
  },
  "center_terminalcity": {
    "name": "CENTRO CENTRO CIDADE TERMINAL",
    "rows": [
      "wwwwwwwwwwww",
      "w__________w",
      "w__________w",
      "w__________w",
      "w__________w",
      "w__________w",
      "w__________w",
      "w__________w",
      "w__________w",
      "w__________w",
      "w_____m____w",
      "wwwwwwwwwwww"
    ],
    "warps": {
      "6,10": {
        "map": "terminalcity",
        "x": 4,
        "y": 8,
        "facing": "down"
      }
    },
    "signs": {},
    "npcs": [
      {
        "id": "nurse_CENTRO CIDADE TERMINAL",
        "x": 6,
        "y": 2,
        "kind": "nurse",
        "facing": "down",
        "special": "nurse"
      }
    ]
  },
  "shop_terminalcity": {
    "name": "LOJA LOJA CIDADE TERMINAL",
    "rows": [
      "wwwwwwwwwwww",
      "w__________w",
      "w__________w",
      "w__________w",
      "w__________w",
      "w__________w",
      "w__________w",
      "w__________w",
      "w__________w",
      "w__________w",
      "w_____m____w",
      "wwwwwwwwwwww"
    ],
    "warps": {
      "6,10": {
        "map": "terminalcity",
        "x": 15,
        "y": 14,
        "facing": "down"
      }
    },
    "signs": {},
    "npcs": [
      {
        "id": "shop_LOJA CIDADE TERMINAL",
        "x": 6,
        "y": 2,
        "kind": "clerk",
        "facing": "down",
        "special": "shop"
      }
    ]
  },
  "gym_terminalcity": {
    "name": "GINÁSIO GINÁSIO CIDADE TERMINAL",
    "rows": [
      "wwwwwwwwwwww",
      "w__________w",
      "w__________w",
      "w__________w",
      "w__O____O__w",
      "w__________w",
      "w__________w",
      "w__O____O__w",
      "w__________w",
      "w__________w",
      "w_____m____w",
      "wwwwwwwwwwww"
    ],
    "warps": {
      "6,10": {
        "map": "terminalcity",
        "x": 10,
        "y": 8,
        "facing": "down"
      }
    },
    "signs": {},
    "npcs": [
      {
        "id": "junior_terminalcity",
        "x": 4,
        "y": 5,
        "kind": "hiker",
        "facing": "down",
        "trainer": {
          "flag": "tr_apprentice_terminalcity",
          "name": "Aprendiz de AXEL",
          "range": 2,
          "party": [
            [
              "rubyrion",
              60
            ]
          ],
          "prize": 945,
          "intro": [
            "APRENDIZ: O ginásio de AXEL não é fácil!"
          ],
          "loseText": "Muito bem! Continue em frente.",
          "after": [
            "A estratégia certa faz toda a diferença."
          ]
        }
      },
      {
        "id": "leader_terminalcity",
        "x": 6,
        "y": 2,
        "kind": "leader_terminalcity",
        "facing": "down",
        "trainer": {
          "flag": "tr_gym_terminalcity",
          "name": "Líder AXEL",
          "range": 0,
          "party": [
            [
              "rubyrion",
              61
            ],
            [
              "phyperion",
              63
            ]
          ],
          "prize": 4725,
          "badgeName": "INSÍGNIA DE TERMINAL",
          "badge": true,
          "intro": [
            "AXEL: Você chegou ao meu ginásio.",
            "Mostre que sua equipe consegue superar este desafio!"
          ],
          "loseText": "Você venceu com estratégia.",
          "after": [
            "AXEL: A Insígnia de TERMINAL agora é sua!",
            "Cada vitória torna a próxima jornada possível."
          ]
        }
      }
    ]
  },
  "terminalcity": {
    "name": "CIDADE TERMINAL",
    "outdoor": true,
    "rows": [
      "TTTTTTTTT::TTTTTTTTT",
      "T...:....::....:...T",
      "T...:....::....:...T",
      "T..s:....::....:...T",
      "T...:....::....:...T",
      "T.rrrrr.rrrrr..:...T",
      "T:rrrrr:rrrrr::::::T",
      "T.wwDww.wwDww..:...T",
      "T...:....::....:...T",
      "T...:....::....:...T",
      "T...:....::....:...T",
      "T...:....::..rrrrr.T",
      "T...:....::..rrrrr.T",
      "T...:....::..wwDww.T",
      "T::s:::::::::::::s:T",
      "T...:....::....:...T",
      "T...:....::....:...T",
      "T...:....::....:...T",
      "T::::::::::::::::::T",
      "T...:....::....:...T",
      "T...:....::....:...T",
      "TTTTTTTTT::TTTTTTTTT"
    ],
    "links": {
      "up": "victoryroad",
      "down": "finalroute"
    },
    "warps": {
      "4,7": {
        "map": "center_terminalcity",
        "x": 6,
        "y": 9,
        "facing": "up"
      },
      "15,13": {
        "map": "shop_terminalcity",
        "x": 6,
        "y": 9,
        "facing": "up"
      },
      "10,7": {
        "map": "gym_terminalcity",
        "x": 6,
        "y": 9,
        "facing": "up"
      }
    },
    "signs": {
      "3,3": "CIDADE TERMINAL\nO último ginásio testa tudo que você aprendeu.",
      "3,14": "CENTRO DSMON — Recuperação gratuita.",
      "17,14": "LOJA DSMON — Cápsulas e medicamentos."
    },
    "npcs": [
      {
        "id": "citizen_terminalcity",
        "x": 7,
        "y": 12,
        "kind": "villager",
        "facing": "left",
        "wander": true,
        "dialog": [
          "Bem-vindo a CIDADE TERMINAL.",
          "O último ginásio testa tudo que você aprendeu."
        ]
      },
      {
        "id": "guide_terminalcity",
        "x": 13,
        "y": 17,
        "kind": "villager2",
        "facing": "up",
        "dialog": [
          "GUIA: Aqui, suas insígnias abrem novos caminhos.",
          "Consulte OBJETIVOS no menu para descobrir seu próximo passo."
        ]
      }
    ]
  },
  "victoryroad": {
    "name": "CAMINHO DOS CAMPEÕES",
    "outdoor": true,
    "rows": [
      "TTTTTTTTT::TTTTTTTTT",
      "T........::........T",
      "T.O..t...::........T",
      "T.ts:O...::...t:tt.T",
      "T..t:.t..::..tO:t..T",
      "T.::::::::::::::::.T",
      "T.t.:.O..::...O:tt.T",
      "T...:tt:.::....:...T",
      "T...:....::....:.t.T",
      "T..t:....::..O.:...T",
      "T.:s::::::::::::::.T",
      "T..O:....::...O:.t.T",
      "T..t:OO..::.:.t:tt.T",
      "T.O.:.t..::..tO:...T",
      "T..t:Ot..::....:.O.T",
      "T.::::::::::::::::.T",
      "T...:tt..::...O:O..T",
      "T...:....::....:...T",
      "T.tt:tt..::....:t..T",
      "T..t.tt..::..tO..t.T",
      "T........::........T",
      "TTTTTTTTT::TTTTTTTTT"
    ],
    "links": {
      "up": "league",
      "down": "terminalcity"
    },
    "warps": {},
    "signs": {
      "3,3": "CAMINHO DOS CAMPEÕES\nSomente quem domina a própria equipe pode passar.",
      "3,10": "__treasure__victoryroad:greatball:1"
    },
    "npcs": [
      {
        "id": "victoryroad_tr_0",
        "x": 7,
        "y": 7,
        "kind": "scout",
        "facing": "down",
        "trainer": {
          "flag": "tr_victoryroad_0",
          "name": "Explorador NOVA",
          "range": 2,
          "party": [
            [
              "pydra",
              61
            ],
            [
              "rubyrion",
              63
            ]
          ],
          "prize": 1071,
          "intro": [
            "Aqui em CAMINHO DOS CAMPEÕES, cada passo é uma prova.",
            "Vamos descobrir o que sua equipe sabe fazer!"
          ],
          "loseText": "Você dominou a batalha!",
          "after": [
            "Continue treinando. Os próximos desafios serão maiores."
          ]
        }
      },
      {
        "id": "victoryroad_tr_1",
        "x": 12,
        "y": 12,
        "kind": "hiker",
        "facing": "down",
        "trainer": {
          "flag": "tr_victoryroad_1",
          "name": "Patrulheiro NOVA",
          "range": 2,
          "party": [
            [
              "rubyrion",
              61
            ],
            [
              "stackonix",
              63
            ]
          ],
          "prize": 1071,
          "intro": [
            "Aqui em CAMINHO DOS CAMPEÕES, cada passo é uma prova.",
            "Vamos descobrir o que sua equipe sabe fazer!"
          ],
          "loseText": "Você dominou a batalha!",
          "after": [
            "Continue treinando. Os próximos desafios serão maiores."
          ]
        }
      }
    ],
    "encounters": {
      "rate": 0.13,
      "levels": [
        60,
        68
      ],
      "table": [
        [
          "pydra",
          25
        ],
        [
          "rubyrion",
          25
        ],
        [
          "stackonix",
          25
        ]
      ]
    }
  },
  "center_league": {
    "name": "CENTRO CENTRO PLANALTO DA LIGA DSMON",
    "rows": [
      "wwwwwwwwwwww",
      "w__________w",
      "w__________w",
      "w__________w",
      "w__________w",
      "w__________w",
      "w__________w",
      "w__________w",
      "w__________w",
      "w__________w",
      "w_____m____w",
      "wwwwwwwwwwww"
    ],
    "warps": {
      "6,10": {
        "map": "league",
        "x": 4,
        "y": 8,
        "facing": "down"
      }
    },
    "signs": {},
    "npcs": [
      {
        "id": "nurse_CENTRO PLANALTO DA LIGA DSMON",
        "x": 6,
        "y": 2,
        "kind": "nurse",
        "facing": "down",
        "special": "nurse"
      }
    ]
  },
  "shop_league": {
    "name": "LOJA LOJA PLANALTO DA LIGA DSMON",
    "rows": [
      "wwwwwwwwwwww",
      "w__________w",
      "w__________w",
      "w__________w",
      "w__________w",
      "w__________w",
      "w__________w",
      "w__________w",
      "w__________w",
      "w__________w",
      "w_____m____w",
      "wwwwwwwwwwww"
    ],
    "warps": {
      "6,10": {
        "map": "league",
        "x": 15,
        "y": 14,
        "facing": "down"
      }
    },
    "signs": {},
    "npcs": [
      {
        "id": "shop_LOJA PLANALTO DA LIGA DSMON",
        "x": 6,
        "y": 2,
        "kind": "clerk",
        "facing": "down",
        "special": "shop"
      }
    ]
  },
  "leaguehall": {
    "name": "CASA LIGA DSMON",
    "rows": [
      "wwwwwwwwwwww",
      "w__________w",
      "w__________w",
      "w__________w",
      "w__________w",
      "w__________w",
      "w__________w",
      "w__________w",
      "w__________w",
      "w__________w",
      "w_____m____w",
      "wwwwwwwwwwww"
    ],
    "warps": {
      "6,10": {
        "map": "league",
        "x": 10,
        "y": 8,
        "facing": "down"
      }
    },
    "signs": {},
    "npcs": [
      {
        "id": "elite_1",
        "x": 2,
        "y": 2,
        "kind": "scout",
        "facing": "down",
        "trainer": {
          "flag": "tr_elite_1",
          "name": "ALICE",
          "range": 0,
          "party": [
            [
              "codewisp",
              62
            ],
            [
              "phavion",
              63
            ],
            [
              "python",
              64
            ]
          ],
          "prize": 3500,
          "intro": [
            "ALICE: Cada equipe tem uma história.",
            "Mostre a sua para a Liga DSMON!"
          ],
          "loseText": "Você superou meu desafio.",
          "after": [
            "Sua jornada não termina aqui."
          ]
        }
      },
      {
        "id": "elite_2",
        "x": 4,
        "y": 2,
        "kind": "scout",
        "facing": "down",
        "trainer": {
          "flag": "tr_elite_2",
          "name": "BRUNO",
          "range": 0,
          "party": [
            [
              "stackonix",
              64
            ],
            [
              "rubyxel",
              65
            ],
            [
              "python",
              66
            ]
          ],
          "prize": 4000,
          "intro": [
            "BRUNO: Cada equipe tem uma história.",
            "Mostre a sua para a Liga DSMON!"
          ],
          "loseText": "Você superou meu desafio.",
          "after": [
            "Sua jornada não termina aqui."
          ]
        }
      },
      {
        "id": "elite_3",
        "x": 6,
        "y": 2,
        "kind": "scout",
        "facing": "down",
        "trainer": {
          "flag": "tr_elite_3",
          "name": "CELINA",
          "range": 0,
          "party": [
            [
              "scriptail",
              66
            ],
            [
              "stackonix",
              67
            ],
            [
              "pydra",
              68
            ]
          ],
          "prize": 4500,
          "intro": [
            "CELINA: Cada equipe tem uma história.",
            "Mostre a sua para a Liga DSMON!"
          ],
          "loseText": "Você superou meu desafio.",
          "after": [
            "Sua jornada não termina aqui."
          ]
        }
      },
      {
        "id": "elite_4",
        "x": 8,
        "y": 2,
        "kind": "scout",
        "facing": "down",
        "trainer": {
          "flag": "tr_elite_4",
          "name": "DÁRIO",
          "range": 0,
          "party": [
            [
              "rubyrion",
              68
            ],
            [
              "phyperion",
              69
            ],
            [
              "stackonix",
              70
            ]
          ],
          "prize": 5000,
          "intro": [
            "DÁRIO: Cada equipe tem uma história.",
            "Mostre a sua para a Liga DSMON!"
          ],
          "loseText": "Você superou meu desafio.",
          "after": [
            "Sua jornada não termina aqui."
          ]
        }
      },
      {
        "id": "elite_5",
        "x": 10,
        "y": 2,
        "kind": "leader",
        "facing": "down",
        "trainer": {
          "flag": "tr_elite_5",
          "name": "CAMPEÃ MAYA",
          "range": 0,
          "party": [
            [
              "pydra",
              71
            ],
            [
              "python",
              72
            ],
            [
              "rubyrion",
              73
            ]
          ],
          "prize": 5500,
          "intro": [
            "CAMPEÃ MAYA: Cada equipe tem uma história.",
            "Mostre a sua para a Liga DSMON!"
          ],
          "loseText": "Você superou meu desafio.",
          "after": [
            "Sua jornada não termina aqui."
          ]
        }
      }
    ]
  },
  "league": {
    "name": "PLANALTO DA LIGA DSMON",
    "outdoor": true,
    "rows": [
      "TTTTTTTTT::TTTTTTTTT",
      "T...:....::....:...T",
      "T...:....::....:...T",
      "T..s:....::....:...T",
      "T...:....::....:...T",
      "T.rrrrr.rrrrr..:...T",
      "T:rrrrr:rrrrr::::::T",
      "T.wwDww.wwDww..:...T",
      "T...:....::....:...T",
      "T...:....::....:...T",
      "T...:....::....:...T",
      "T...:....::..rrrrr.T",
      "T...:....::..rrrrr.T",
      "T...:....::..wwDww.T",
      "T::s:::::::::::::s:T",
      "T...:....::....:...T",
      "T...:....::....:...T",
      "T...:....::....:...T",
      "T::::::::::::::::::T",
      "T...:....::....:...T",
      "T...:....::....:...T",
      "TTTTTTTTT::TTTTTTTTT"
    ],
    "links": {
      "up": "archiveisland",
      "down": "victoryroad"
    },
    "warps": {
      "4,7": {
        "map": "center_league",
        "x": 6,
        "y": 9,
        "facing": "up"
      },
      "15,13": {
        "map": "shop_league",
        "x": 6,
        "y": 9,
        "facing": "up"
      },
      "10,7": {
        "map": "leaguehall",
        "x": 6,
        "y": 9,
        "facing": "up"
      }
    },
    "signs": {
      "3,3": "PLANALTO DA LIGA DSMON\nA Liga aguarda os maiores treinadores.",
      "3,14": "CENTRO DSMON — Recuperação gratuita.",
      "17,14": "LOJA DSMON — Cápsulas e medicamentos."
    },
    "npcs": [
      {
        "id": "citizen_league",
        "x": 7,
        "y": 12,
        "kind": "villager",
        "facing": "left",
        "wander": true,
        "dialog": [
          "Bem-vindo a PLANALTO DA LIGA DSMON.",
          "A Liga aguarda os maiores treinadores."
        ]
      },
      {
        "id": "guide_league",
        "x": 13,
        "y": 17,
        "kind": "villager2",
        "facing": "up",
        "dialog": [
          "GUIA: Aqui, suas insígnias abrem novos caminhos.",
          "Consulte OBJETIVOS no menu para descobrir seu próximo passo."
        ]
      },
      {
        "id": "league_guard",
        "x": 12,
        "y": 10,
        "kind": "leader",
        "facing": "left",
        "dialog": [
          "GUARDA: O Planalto reúne os treinadores mais experientes.",
          "Só oito insígnias e o fim da crise de Null garantem a entrada."
        ]
      }
    ]
  },
  "archiveisland": {
    "name": "ARQUIPÉLAGO DO ARQUIVO",
    "outdoor": true,
    "rows": [
      "TTTTTTTTT::TTTTTTTTT",
      "T...:....::....:...T",
      "T...:....::....:...T",
      "T..s:....::....:...T",
      "T...:....::....:...T",
      "T...:....::....:...T",
      "T::::::::::::::::::T",
      "T...:..:.::....:...T",
      "T...:....::....:...T",
      "T...:....::....:...T",
      "T..s:....::...s:...T",
      "T...:....::....:...T",
      "T...:....::.:..:...T",
      "T...:....::....:...T",
      "T::::::::::::::::::T",
      "T...:....::....:...T",
      "T...:....::....:...T",
      "T...:..:.::....:...T",
      "T::::::::::::::::::T",
      "T...:....::....:...T",
      "T...:....::....:...T",
      "TTTTTTTTT::TTTTTTTTT"
    ],
    "links": {
      "down": "league"
    },
    "warps": {},
    "signs": {
      "3,3": "ARQUIPÉLAGO DO ARQUIVO\nA ilha secreta conserva os dados da jornada.",
      "3,10": "__treasure__archiveisland:greatball:1",
      "14,10": "__quest__archive_tablet"
    },
    "npcs": [
      {
        "id": "archiveisland_tr_0",
        "x": 7,
        "y": 7,
        "kind": "scout",
        "facing": "down",
        "trainer": {
          "flag": "tr_archiveisland_0",
          "name": "Explorador TÉO",
          "range": 2,
          "party": [
            [
              "python",
              68
            ],
            [
              "codewisp",
              70
            ]
          ],
          "prize": 1190,
          "intro": [
            "Aqui em ARQUIPÉLAGO DO ARQUIVO, cada passo é uma prova.",
            "Vamos descobrir o que sua equipe sabe fazer!"
          ],
          "loseText": "Você dominou a batalha!",
          "after": [
            "Continue treinando. Os próximos desafios serão maiores."
          ]
        }
      },
      {
        "id": "archiveisland_tr_1",
        "x": 12,
        "y": 12,
        "kind": "hiker",
        "facing": "down",
        "trainer": {
          "flag": "tr_archiveisland_1",
          "name": "Patrulheiro TÉO",
          "range": 2,
          "party": [
            [
              "codewisp",
              68
            ],
            [
              "stackonix",
              70
            ]
          ],
          "prize": 1190,
          "intro": [
            "Aqui em ARQUIPÉLAGO DO ARQUIVO, cada passo é uma prova.",
            "Vamos descobrir o que sua equipe sabe fazer!"
          ],
          "loseText": "Você dominou a batalha!",
          "after": [
            "Continue treinando. Os próximos desafios serão maiores."
          ]
        }
      },
      {
        "id": "q_archive_tablet",
        "x": 7,
        "y": 17,
        "kind": "picnic",
        "facing": "left",
        "special": "quest"
      },
      {
        "id": "post_rex",
        "x": 11,
        "y": 8,
        "kind": "rival",
        "facing": "down",
        "trainer": {
          "flag": "tr_post_rex",
          "name": "REX — REVANCHE",
          "range": 0,
          "party": [
            [
              "pydra",
              70
            ],
            [
              "rubyrion",
              70
            ],
            [
              "stackonix",
              72
            ]
          ],
          "prize": 8800,
          "intro": [
            "REX: Depois da Liga, encontrei meu próprio caminho.",
            "Vamos ver como nossas equipes cresceram!"
          ],
          "loseText": "É por isso que somos rivais!",
          "after": [
            "REX: Até a próxima! Vou seguir treinando."
          ]
        }
      }
    ],
    "encounters": {
      "rate": 0.13,
      "levels": [
        67,
        75
      ],
      "table": [
        [
          "python",
          25
        ],
        [
          "codewisp",
          25
        ],
        [
          "stackonix",
          25
        ]
      ]
    }
  },
  "hollow": {
    "name": "CLAREIRA OCULTA",
    "rows": [
      "wwwwwwwwwwww",
      "w__________w",
      "w__________w",
      "w___s______w",
      "w__________w",
      "w__________w",
      "w__________w",
      "w__________w",
      "w__________w",
      "w__________w",
      "w_____m____w",
      "wwwwwwwwwwww"
    ],
    "warps": {
      "6,10": {
        "map": "floresta",
        "x": 5,
        "y": 10,
        "facing": "down"
      }
    },
    "signs": {
      "4,3": "__treasure__hollow:greatball:3"
    },
    "npcs": []
  },
  "vaultroom": {
    "name": "COFRE ESQUECIDO",
    "rows": [
      "wwwwwwwwwwww",
      "w__________w",
      "w__________w",
      "w___s______w",
      "w__________w",
      "w__________w",
      "w__________w",
      "w__________w",
      "w__________w",
      "w__________w",
      "w_____m____w",
      "wwwwwwwwwwww"
    ],
    "warps": {
      "6,10": {
        "map": "corepath",
        "x": 5,
        "y": 10,
        "facing": "down"
      }
    },
    "signs": {
      "4,3": "__treasure__vaultroom:greatball:3"
    },
    "npcs": []
  }
});
MAPS.stonegate.links.up = "route2";
Object.assign(MAP_DECALS, {"algoritmia": [{"img": "center", "x0": 2, "y0": 5, "x1": 6, "y1": 7}, {"img": "house", "x0": 8, "y0": 5, "x1": 12, "y1": 7}, {"img": "mart", "x0": 13, "y0": 11, "x1": 17, "y1": 13}], "databurgh": [{"img": "center", "x0": 2, "y0": 5, "x1": 6, "y1": 7}, {"img": "house", "x0": 8, "y0": 5, "x1": 12, "y1": 7}, {"img": "mart", "x0": 13, "y0": 11, "x1": 17, "y1": 13}], "cifraria": [{"img": "center", "x0": 2, "y0": 5, "x1": 6, "y1": 7}, {"img": "house", "x0": 8, "y0": 5, "x1": 12, "y1": 7}, {"img": "mart", "x0": 13, "y0": 11, "x1": 17, "y1": 13}], "protocolia": [{"img": "center", "x0": 2, "y0": 5, "x1": 6, "y1": 7}, {"img": "house", "x0": 8, "y0": 5, "x1": 12, "y1": 7}, {"img": "mart", "x0": 13, "y0": 11, "x1": 17, "y1": 13}], "portos": [{"img": "center", "x0": 2, "y0": 5, "x1": 6, "y1": 7}, {"img": "house", "x0": 8, "y0": 5, "x1": 12, "y1": 7}, {"img": "mart", "x0": 13, "y0": 11, "x1": 17, "y1": 13}], "kernelcity": [{"img": "center", "x0": 2, "y0": 5, "x1": 6, "y1": 7}, {"img": "house", "x0": 8, "y0": 5, "x1": 12, "y1": 7}, {"img": "mart", "x0": 13, "y0": 11, "x1": 17, "y1": 13}], "terminalcity": [{"img": "center", "x0": 2, "y0": 5, "x1": 6, "y1": 7}, {"img": "house", "x0": 8, "y0": 5, "x1": 12, "y1": 7}, {"img": "mart", "x0": 13, "y0": 11, "x1": 17, "y1": 13}], "league": [{"img": "center", "x0": 2, "y0": 5, "x1": 6, "y1": 7}, {"img": "house", "x0": 8, "y0": 5, "x1": 12, "y1": 7}, {"img": "mart", "x0": 13, "y0": 11, "x1": 17, "y1": 13}]});

/* Abre a saída norte do primeiro ginásio sem mudar o resto da cidade. */
MAPS.stonegate.rows[0] = MAPS.stonegate.rows[0].slice(0,9)+"::"+MAPS.stonegate.rows[0].slice(11);
MAPS.stonegate.rows[1] = MAPS.stonegate.rows[1].slice(0,9)+"::"+MAPS.stonegate.rows[1].slice(11);
MAPS.route2.links.up = 'floresta';
MAPS.hollow.warps['6,10'].x=4;
MAPS.vaultroom.warps['6,10'].x=4;

/* Encontros narrativos: rival e integrantes da organização inimiga. */
MAPS.floresta.npcs.push({id:'rex_forest',x:12,y:16,kind:'rival',facing:'down',trainer:{flag:'tr_rex_forest',name:'REX — FLORESTA',range:0,party:[['rubynx',15],['phplume',16]],prize:550,intro:['REX: Você também achou a trilha escondida?','Aprendi que vencer não é só ter sorte. Vamos tentar outra vez!'],loseText:'Sua equipe melhorou muito. Eu vou continuar treinando.',after:['REX: A Insígnia de Folha está esperando por você.']}});
MAPS.cryptpath.npcs.push({id:'rex_cipher',x:11,y:16,kind:'rival',facing:'down',trainer:{flag:'tr_rex_cipher',name:'REX — DESAFIO CIFRADO',range:0,party:[['python',29],['rubyxel',30]],prize:1050,intro:['REX: Estou seguindo mensagens estranhas do grupo chamado Ordem Null.','Quero saber se você está pronto para enfrentá-los.'],loseText:'Você sabe proteger seus companheiros.',after:['REX: Cuidado. Esses criminosos apagam registros de tudo que tocam.']}});
MAPS.corepath.npcs.push({id:'null_scout',x:11,y:14,kind:'hiker',facing:'down',trainer:{flag:'tr_null_scout',name:'Vigia da Ordem Null',range:2,party:[['stackonix',48],['python',49]],prize:1700,intro:['VIGIA: O Arquiteto Null vai reiniciar as memórias do mundo.','Ninguém interfere na nossa missão!'],loseText:'Nossos protocolos falharam...',after:['VIGIA: O Arquiteto está na fortaleza, adiante.']}});
MAPS.nullbase.npcs.push({id:'rex_null',x:12,y:7,kind:'rival',facing:'left',dialog:['REX: Não vou deixar que a Ordem Null apague nossas lembranças.','Vença o Arquiteto no centro da fortaleza!']});
MAPS.archiveisland.npcs.push({id:'tower_keeper',x:7,y:13,kind:'prof',facing:'right',special:'tower'});

/* Espécie rara: praticamente inexistente fora do pós-jogo. */
MAPS.nullbase.encounters.table.push(['rubyrion',2]);
MAPS.archiveisland.encounters.table.push(['rubyrion',3]);
/* Personalidades diferentes para cada líder e seus aprendizes. */
const LEADER_STORIES={
 algoritmia:['LIA: Meu ginásio é um labirinto de decisões.','Em qualquer algoritmo, um detalhe muda o resultado.','Consegue encontrar a melhor estratégia?'],
 databurgh:['DANTE: Registro cada batalha para aprender com meus erros.','Uma equipe bem organizada é mais forte que números isolados.'],
 cifraria:['VERA: A confiança é uma chave que nunca deve ser compartilhada.','Mostre como protegeria seus parceiros de uma ameaça desconhecida.'],
 protocolia:['MARINA: Sou marinheira e treinadora. Tempestades me ensinaram a adaptar os planos.','Nada fica parado: nem o mar, nem nossa jornada.'],
 portos:['CAIO: Todo grande sistema depende de quem cuida dos pequenos detalhes.','Minha equipe funciona em conjunto, como servidores em rede.'],
 kernelcity:['IONA: Depois da ameaça da Ordem Null, a cidade precisa de bons treinadores.','A força sem responsabilidade pode destruir uma rede inteira.'],
 terminalcity:['AXEL: Nenhuma batalha é decidida só pela velocidade.','Você chegou até aqui porque aprendeu a corrigir suas falhas. Mostre o que sabe.']
};
for(const [city,lines] of Object.entries(LEADER_STORIES)){
  const gym=MAPS['gym_'+city];
  const leader=gym.npcs.find(n=>n.id==='leader_'+city);
  if(leader)leader.trainer.intro=lines;
}
/* Conselhos próprios de cada nova região. */
const TOWN_GUIDES={
 algoritmia:'As soluções simples exigem paciência. A Floresta dos Algoritmos esconde atalhos.',
 databurgh:'O Túnel da Compilação contém minérios e registros esquecidos.',
 cifraria:'A Ordem Null foi vista perto da passagem cifrada. Guarde suas senhas.',
 protocolia:'A Costa dos Protocolos tem objetos trazidos pela maré.',
 portos:'Nenhum servidor fica de pé sozinho. Proteja quem caminha com você.',
 kernelcity:'As memórias foram salvas, mas o futuro ainda exige cuidado.',
 terminalcity:'A Liga DSMON testa estratégia, não apenas níveis.'
};
for(const [city,line] of Object.entries(TOWN_GUIDES)){
  const m=MAPS[city];
  const npc=m.npcs.find(n=>n.id==='guide_'+city);
  if(npc)npc.dialog=[`GUIA: Você chegou a ${m.name}.`,line];
}
