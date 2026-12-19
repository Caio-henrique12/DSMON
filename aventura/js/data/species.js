// DSMON: 13 original forms from DSMON_Atualizado(6), unique forms.
const SPECIES = {
  "pythos": {
    "name": "PYTHOS",
    "types": [
      "DRAGON"
    ],
    "base": [
      47,
      45,
      45,
      50,
      46,
      48
    ],
    "catchRate": 95,
    "expYield": 60,
    "learnset": [
      {
        "lv": 1,
        "move": "byteshock"
      },
      {
        "lv": 1,
        "move": "loopstrike"
      },
      {
        "lv": 5,
        "move": "syntaxrush"
      },
      {
        "lv": 9,
        "move": "debugpulse"
      }
    ],
    "blurb": "Ágil e imprevisível. Ataca com pulsos de código e descargas rápidas.",
    "evolve": {
      "at": 16,
      "to": "python"
    }
  },
  "python": {
    "name": "PYTHON",
    "types": [
      "DRAGON"
    ],
    "base": [
      59,
      58,
      57,
      63,
      57,
      59
    ],
    "catchRate": 55,
    "expYield": 115,
    "learnset": [
      {
        "lv": 1,
        "move": "byteshock"
      },
      {
        "lv": 1,
        "move": "loopstrike"
      },
      {
        "lv": 1,
        "move": "syntaxrush"
      },
      {
        "lv": 1,
        "move": "debugpulse"
      }
    ],
    "blurb": "Ágil e imprevisível. Ataca com pulsos de código e descargas rápidas.",
    "evolve": {
      "at": 32,
      "to": "pydra"
    }
  },
  "pydra": {
    "name": "PYDRA",
    "types": [
      "DRAGON"
    ],
    "base": [
      71,
      71,
      69,
      76,
      68,
      70
    ],
    "catchRate": 55,
    "expYield": 170,
    "learnset": [
      {
        "lv": 1,
        "move": "byteshock"
      },
      {
        "lv": 1,
        "move": "loopstrike"
      },
      {
        "lv": 1,
        "move": "syntaxrush"
      },
      {
        "lv": 1,
        "move": "debugpulse"
      }
    ],
    "blurb": "Ágil e imprevisível. Ataca com pulsos de código e descargas rápidas."
  },
  "phplume": {
    "name": "PHPLUME",
    "types": [
      "FLYING"
    ],
    "base": [
      50,
      48,
      45,
      53,
      46,
      48
    ],
    "catchRate": 95,
    "expYield": 60,
    "learnset": [
      {
        "lv": 1,
        "move": "gemflame"
      },
      {
        "lv": 1,
        "move": "crimsoncut"
      },
      {
        "lv": 5,
        "move": "railsburst"
      },
      {
        "lv": 9,
        "move": "hotfix"
      }
    ],
    "blurb": "Poder bruto e energia intensa. Inicia como um pequeno pássaro de código.",
    "evolve": {
      "at": 16,
      "to": "phavion"
    }
  },
  "phavion": {
    "name": "PHAVION",
    "types": [
      "FLYING"
    ],
    "base": [
      62,
      61,
      57,
      66,
      57,
      59
    ],
    "catchRate": 55,
    "expYield": 115,
    "learnset": [
      {
        "lv": 1,
        "move": "gemflame"
      },
      {
        "lv": 1,
        "move": "crimsoncut"
      },
      {
        "lv": 1,
        "move": "railsburst"
      },
      {
        "lv": 1,
        "move": "hotfix"
      }
    ],
    "blurb": "Poder bruto e energia intensa. Inicia como um pequeno pássaro de código.",
    "evolve": {
      "at": 32,
      "to": "phyperion"
    }
  },
  "phyperion": {
    "name": "PHYPERION",
    "types": [
      "FLYING"
    ],
    "base": [
      74,
      74,
      69,
      79,
      68,
      70
    ],
    "catchRate": 55,
    "expYield": 170,
    "learnset": [
      {
        "lv": 1,
        "move": "gemflame"
      },
      {
        "lv": 1,
        "move": "crimsoncut"
      },
      {
        "lv": 1,
        "move": "railsburst"
      },
      {
        "lv": 1,
        "move": "hotfix"
      }
    ],
    "blurb": "Poder bruto e energia intensa. Inicia como um pequeno pássaro de código."
  },
  "javaffe": {
    "name": "JAVAFFE",
    "types": [
      "GHOST"
    ],
    "base": [
      54,
      42,
      45,
      47,
      46,
      48
    ],
    "catchRate": 95,
    "expYield": 60,
    "learnset": [
      {
        "lv": 1,
        "move": "aquaquery"
      },
      {
        "lv": 1,
        "move": "waveselect"
      },
      {
        "lv": 5,
        "move": "oceanbackup"
      },
      {
        "lv": 9,
        "move": "restoredata"
      }
    ],
    "blurb": "Resistente e equilibrado. Controla água e aguenta batalhas longas."
  },
  "codewisp": {
    "name": "CODEWISP",
    "types": [
      "FIRE"
    ],
    "base": [
      50,
      51,
      45,
      56,
      46,
      48
    ],
    "catchRate": 95,
    "expYield": 60,
    "learnset": [
      {
        "lv": 1,
        "move": "scriptblaze"
      },
      {
        "lv": 1,
        "move": "runtimeclaw"
      },
      {
        "lv": 5,
        "move": "infernoloop"
      },
      {
        "lv": 9,
        "move": "hotreload"
      }
    ],
    "blurb": "Felino de fogo feito de JavaScript puro. Evolui queimando bugs.",
    "evolve": {
      "at": 16,
      "to": "scriptail"
    }
  },
  "scriptail": {
    "name": "SCRIPTAIL",
    "types": [
      "FIRE"
    ],
    "base": [
      62,
      64,
      57,
      69,
      57,
      59
    ],
    "catchRate": 55,
    "expYield": 115,
    "learnset": [
      {
        "lv": 1,
        "move": "scriptblaze"
      },
      {
        "lv": 1,
        "move": "runtimeclaw"
      },
      {
        "lv": 1,
        "move": "infernoloop"
      },
      {
        "lv": 1,
        "move": "hotreload"
      }
    ],
    "blurb": "Felino de fogo feito de JavaScript puro. Evolui queimando bugs.",
    "evolve": {
      "at": 32,
      "to": "stackonix"
    }
  },
  "stackonix": {
    "name": "STACKONIX",
    "types": [
      "FIRE"
    ],
    "base": [
      74,
      77,
      69,
      82,
      68,
      70
    ],
    "catchRate": 55,
    "expYield": 170,
    "learnset": [
      {
        "lv": 1,
        "move": "scriptblaze"
      },
      {
        "lv": 1,
        "move": "runtimeclaw"
      },
      {
        "lv": 1,
        "move": "infernoloop"
      },
      {
        "lv": 1,
        "move": "hotreload"
      }
    ],
    "blurb": "Felino de fogo feito de JavaScript puro. Evolui queimando bugs."
  },
  "rubynx": {
    "name": "RUBYNX",
    "types": [
      "CRYSTAL"
    ],
    "base": [
      51,
      48,
      45,
      53,
      46,
      48
    ],
    "catchRate": 95,
    "expYield": 60,
    "learnset": [
      {
        "lv": 1,
        "move": "rubygem"
      },
      {
        "lv": 1,
        "move": "crystalclaw"
      },
      {
        "lv": 5,
        "move": "infernoloop"
      },
      {
        "lv": 9,
        "move": "hotreload"
      }
    ],
    "blurb": "Nasce como um cristal ardente, evoluindo para uma fera rubi indomável.",
    "evolve": {
      "at": 16,
      "to": "rubyxel"
    }
  },
  "rubyxel": {
    "name": "RUBYXEL",
    "types": [
      "CRYSTAL"
    ],
    "base": [
      63,
      61,
      57,
      66,
      57,
      59
    ],
    "catchRate": 55,
    "expYield": 115,
    "learnset": [
      {
        "lv": 1,
        "move": "rubygem"
      },
      {
        "lv": 1,
        "move": "crystalclaw"
      },
      {
        "lv": 1,
        "move": "infernoloop"
      },
      {
        "lv": 1,
        "move": "hotreload"
      }
    ],
    "blurb": "Nasce como um cristal ardente, evoluindo para uma fera rubi indomável.",
    "evolve": {
      "at": 32,
      "to": "rubyrion"
    }
  },
  "rubyrion": {
    "name": "RUBYRION MAX",
    "types": [
      "CRYSTAL"
    ],
    "base": [
      75,
      74,
      69,
      79,
      68,
      70
    ],
    "catchRate": 55,
    "expYield": 170,
    "learnset": [
      {
        "lv": 1,
        "move": "rubygem"
      },
      {
        "lv": 1,
        "move": "crystalclaw"
      },
      {
        "lv": 1,
        "move": "infernoloop"
      },
      {
        "lv": 1,
        "move": "hotreload"
      }
    ],
    "blurb": "Nasce como um cristal ardente, evoluindo para uma fera rubi indomável."
  }
};

// ===== Creature helpers =====
let _uid = 1;

// Medium-fast experience curve.
function expForLevel(level) { return level * level * level; }

function statFromBase(base, level) { return DSMONProgression.stat(level,base); }
function hpFromBase(base, level) { return DSMONProgression.maxHp(level,base); }

function calcStats(c) {
  const b = SPECIES[c.species].base;
  // Old quiz results remain stored, but extreme bonuses are bounded on use.
  const hpBonus = Math.min(18, Math.max(-6, Number(c.quizBoosts?.hp) || 0));
  const attackBonus = Math.min(5, Math.max(-2, Number(c.quizBoosts?.attack) || 0));
  const defenseBonus = Math.min(6, Math.max(-2, Number(c.quizBoosts?.defense) || 0));
  c.maxHp = Math.max(12, hpFromBase(b[0], c.level) + hpBonus);
  c.atk = Math.max(1, statFromBase(b[1], c.level) + attackBonus);
  c.def = Math.max(1, statFromBase(b[2], c.level) + defenseBonus);
  c.spa = statFromBase(b[3], c.level);
  c.spd = statFromBase(b[4], c.level);
  c.spe = statFromBase(b[5], c.level);
}

// Moves known at a given level: the 4 most recent learnset entries.
function movesAtLevel(speciesId, level) {
  const known = SPECIES[speciesId].learnset.filter(e => e.lv <= level).map(e => e.move);
  const dedup = [...new Set(known)];
  return dedup.slice(-4);
}

function makeCreature(speciesId, level) {
  const c = {
    uid: _uid++,
    species: speciesId,
    level,
    exp: expForLevel(level),
    shiny: Math.random() < 1 / 512,   // shiny encounter rate: 1 in 512
    status: null,       // null | 'PSN' | 'BRN' | 'PAR' | 'SLP' | 'FRZ'
    sleepTurns: 0,
    moves: movesAtLevel(speciesId, level).map(id => ({
      id, pp: MOVES[id].pp, maxPp: MOVES[id].pp,
    })),
  };
  calcStats(c);
  c.hp = c.maxHp;
  return c;
}

function creatureName(c) { return SPECIES[c.species].name; }
function creatureTypes(c) { return SPECIES[c.species].types; }

// Exp needed to go from current total to the next level.
function expToNext(c) {
  if (c.level >= 100) return 0;
  return expForLevel(c.level + 1) - c.exp;
}

// 0..1 progress through the current level's exp band.
function expProgress(c) {
  if (c.level >= 100) return 1;
  const lo = expForLevel(c.level), hi = expForLevel(c.level + 1);
  return Math.max(0, Math.min(1, (c.exp - lo) / (hi - lo)));
}
