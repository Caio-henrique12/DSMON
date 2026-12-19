/* DSMON RPG: pontos de progressão e missões, versão 2. */
const CAMPAIGN={
  "regions": [
    {
      "id": "route2",
      "name": "TRILHA DAS VARIÁVEIS",
      "kind": "route",
      "levels": [
        6,
        12
      ],
      "description": "Um caminho onde as variáveis mudam de valor."
    },
    {
      "id": "floresta",
      "name": "FLORESTA DOS ALGORITMOS",
      "kind": "forest",
      "levels": [
        9,
        15
      ],
      "description": "O código da natureza cresce em silêncio."
    },
    {
      "id": "algoritmia",
      "name": "VILA ALGORITMIA",
      "kind": "town",
      "levels": [
        12,
        18
      ],
      "description": "A cidade de lógica, trilhas e escolhas."
    },
    {
      "id": "tunnel",
      "name": "TÚNEIS DA COMPILAÇÃO",
      "kind": "cave",
      "levels": [
        16,
        23
      ],
      "description": "Uma rede de túneis antigos sob as montanhas."
    },
    {
      "id": "databurgh",
      "name": "CIDADE DO BANCO DE DADOS",
      "kind": "town",
      "levels": [
        20,
        27
      ],
      "description": "Tudo deixa registros nesta cidade."
    },
    {
      "id": "cryptpath",
      "name": "PASSAGEM CRIPTOGRAFADA",
      "kind": "cave",
      "levels": [
        23,
        30
      ],
      "description": "Treinadores desafiam os viajantes desta passagem."
    },
    {
      "id": "cifraria",
      "name": "CIDADE DA CIFRA",
      "kind": "town",
      "levels": [
        27,
        34
      ],
      "description": "Nem todo segredo deve ser aberto."
    },
    {
      "id": "coast",
      "name": "COSTA DOS PROTOCOLOS",
      "kind": "route",
      "levels": [
        30,
        37
      ],
      "description": "As ondas carregam sinais distantes."
    },
    {
      "id": "protocolia",
      "name": "PORTO PROTOCOLIA",
      "kind": "town",
      "levels": [
        34,
        41
      ],
      "description": "Os navegadores daqui conhecem cada sinal."
    },
    {
      "id": "coralroute",
      "name": "ROTA DAS MARÉS DIGITAIS",
      "kind": "route",
      "levels": [
        37,
        44
      ],
      "description": "Pontes de dados atravessam a água."
    },
    {
      "id": "portos",
      "name": "CIDADE DOS SERVIDORES",
      "kind": "town",
      "levels": [
        41,
        48
      ],
      "description": "Infraestrutura, coragem e resistência."
    },
    {
      "id": "corepath",
      "name": "ACESSO AO NÚCLEO",
      "kind": "cave",
      "levels": [
        45,
        51
      ],
      "description": "Um sinal estranho domina a rede."
    },
    {
      "id": "nullbase",
      "name": "FORTALEZA DA ORDEM NULL",
      "kind": "fort",
      "levels": [
        48,
        54
      ],
      "description": "O ponto de origem da corrupção."
    },
    {
      "id": "kernelcity",
      "name": "CIDADE DO KERNEL",
      "kind": "town",
      "levels": [
        51,
        57
      ],
      "description": "O kernel governa o fluxo de energia."
    },
    {
      "id": "finalroute",
      "name": "ESTRADA DOS COMPILADORES",
      "kind": "route",
      "levels": [
        54,
        60
      ],
      "description": "Os últimos desafios ficam cada vez maiores."
    },
    {
      "id": "terminalcity",
      "name": "CIDADE TERMINAL",
      "kind": "town",
      "levels": [
        56,
        63
      ],
      "description": "O último ginásio testa tudo que você aprendeu."
    },
    {
      "id": "victoryroad",
      "name": "CAMINHO DOS CAMPEÕES",
      "kind": "cave",
      "levels": [
        60,
        68
      ],
      "description": "Somente quem domina a própria equipe pode passar."
    },
    {
      "id": "league",
      "name": "PLANALTO DA LIGA DSMON",
      "kind": "league",
      "levels": [
        64,
        70
      ],
      "description": "A Liga aguarda os maiores treinadores."
    },
    {
      "id": "archiveisland",
      "name": "ARQUIPÉLAGO DO ARQUIVO",
      "kind": "island",
      "levels": [
        67,
        75
      ],
      "description": "A ilha secreta conserva os dados da jornada."
    }
  ],
  "badges": [
    {
      "city": "algoritmia",
      "name": "INSÍGNIA DE FOLHA",
      "leader": "LIA",
      "level": 17,
      "flag": "tr_gym_algoritmia"
    },
    {
      "city": "databurgh",
      "name": "INSÍGNIA DE DADOS",
      "leader": "DANTE",
      "level": 27,
      "flag": "tr_gym_databurgh"
    },
    {
      "city": "cifraria",
      "name": "INSÍGNIA DE CIFRA",
      "leader": "VERA",
      "level": 34,
      "flag": "tr_gym_cifraria"
    },
    {
      "city": "protocolia",
      "name": "INSÍGNIA DE ONDA",
      "leader": "MARINA",
      "level": 41,
      "flag": "tr_gym_protocolia"
    },
    {
      "city": "portos",
      "name": "INSÍGNIA DE SERVIDOR",
      "leader": "CAIO",
      "level": 48,
      "flag": "tr_gym_portos"
    },
    {
      "city": "kernelcity",
      "name": "INSÍGNIA DE NÚCLEO",
      "leader": "IONA",
      "level": 56,
      "flag": "tr_gym_kernelcity"
    },
    {
      "city": "terminalcity",
      "name": "INSÍGNIA DE TERMINAL",
      "leader": "AXEL",
      "level": 63,
      "flag": "tr_gym_terminalcity"
    }
  ],
  "quests": [
    {
      "id": "forest_key",
      "title": "A BÚSSOLA DE LIA",
      "start": "algoritmia",
      "target": "floresta",
      "hint": "Pesquise a clareira da floresta e devolva a bússola a ANA.",
      "money": 220,
      "item": "potion",
      "qty": 2
    },
    {
      "id": "tunnel_lamp",
      "title": "LUZ NO TÚNEL",
      "start": "databurgh",
      "target": "tunnel",
      "hint": "Recupere a lanterna do minerador GUS no túnel.",
      "money": 340,
      "item": "superpotion",
      "qty": 1
    },
    {
      "id": "cipher_page",
      "title": "PÁGINA CIFRADA",
      "start": "cifraria",
      "target": "cryptpath",
      "hint": "Localize a página de código de EVA na passagem.",
      "money": 480,
      "item": "greatball",
      "qty": 2
    },
    {
      "id": "coast_signal",
      "title": "SINAL PERDIDO",
      "start": "protocolia",
      "target": "coast",
      "hint": "Encontre a antena avariada na costa.",
      "money": 620,
      "item": "superpotion",
      "qty": 2
    },
    {
      "id": "coral_map",
      "title": "CARTA DAS MARÉS",
      "start": "portos",
      "target": "coralroute",
      "hint": "Encontre o mapa perdido de BIA perto das águas.",
      "money": 850,
      "item": "greatball",
      "qty": 2
    },
    {
      "id": "core_fragment",
      "title": "FRAGMENTO DE NULL",
      "start": "kernelcity",
      "target": "corepath",
      "hint": "Recolha uma prova do núcleo para CÉLIA.",
      "money": 950,
      "item": "fullheal",
      "qty": 2
    },
    {
      "id": "archive_tablet",
      "title": "TÁBUA DOS ARQUIVOS",
      "start": "archiveisland",
      "target": "archiveisland",
      "hint": "Localize a tábua oculta nos arquivos da ilha.",
      "money": 1800,
      "item": "greatball",
      "qty": 4
    }
  ],
  "gates": {
    "stonegate:up": {
      "badge": "INSÍGNIA DE GRANITO",
      "msg": "MASON explica: a Trilha das Variáveis exige a Insígnia de Granito."
    },
    "algoritmia:up": {
      "badge": "INSÍGNIA DE FOLHA",
      "msg": "Você precisa conquistar a Insígnia de Folha."
    },
    "databurgh:up": {
      "badge": "INSÍGNIA DE DADOS",
      "msg": "Você precisa conquistar a Insígnia de Dados."
    },
    "cifraria:up": {
      "badge": "INSÍGNIA DE CIFRA",
      "msg": "Você precisa conquistar a Insígnia de Cifra."
    },
    "protocolia:up": {
      "badge": "INSÍGNIA DE ONDA",
      "msg": "Você precisa conquistar a Insígnia de Onda."
    },
    "portos:up": {
      "badge": "INSÍGNIA DE SERVIDOR",
      "msg": "Você precisa conquistar a Insígnia de Servidor."
    },
    "nullbase:up": {
      "flag": "tr_null_boss",
      "msg": "A Ordem Null bloqueia a passagem. Enfrente o Arquiteto Null primeiro."
    },
    "kernelcity:up": {
      "badge": "INSÍGNIA DE NÚCLEO",
      "msg": "Você precisa conquistar a Insígnia de Núcleo."
    },
    "terminalcity:up": {
      "badge": "INSÍGNIA DE TERMINAL",
      "msg": "Reúna as oito insígnias antes de prosseguir."
    },
    "league:up": {
      "flag": "tr_elite_5",
      "msg": "Derrote a Campeã da Liga para conhecer o pós-jogo."
    }
  }
};
