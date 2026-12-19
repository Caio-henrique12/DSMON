// ===== Move data (Gen 3 values; category follows the Gen 3 by-type split) =====
// cat: 'phys' | 'spec' | 'status'
// effect: { status, chance }                       — inflict major status
//         { stat, stages, target, chance }         — stat stage change ('self' | 'foe')
//           stats: atk def spa spd spe acc eva
//         { volatile: 'flinch'|'confuse', chance } — volatile condition
// prio: priority bracket. hiCrit: 1/8 crit. multi: [min,max] or 2 (multi-hit).
// special: 'superfang' | 'leechseed'
const MOVES = {
  "byteshock": {
    "name": "Byte Shock",
    "type": "DRAGON",
    "cat": "spec",
    "power": 53,
    "acc": 100,
    "pp": 12,
    "desc": "Ágil e imprevisível. Ataca com pulsos de código e descargas rápidas."
  },
  "loopstrike": {
    "name": "Loop Strike",
    "type": "DRAGON",
    "cat": "spec",
    "power": 45,
    "acc": 100,
    "pp": 12,
    "desc": "Ágil e imprevisível. Ataca com pulsos de código e descargas rápidas."
  },
  "syntaxrush": {
    "name": "Syntax Rush",
    "type": "DRAGON",
    "cat": "spec",
    "power": 70,
    "acc": 100,
    "pp": 6,
    "desc": "Ágil e imprevisível. Ataca com pulsos de código e descargas rápidas."
  },
  "debugpulse": {
    "name": "Debug Pulse",
    "type": "DRAGON",
    "cat": "spec",
    "power": 37,
    "acc": 100,
    "pp": 5,
    "desc": "Ágil e imprevisível. Ataca com pulsos de código e descargas rápidas.",
    "heal": 9
  },
  "gemflame": {
    "name": "Gem Flame",
    "type": "FLYING",
    "cat": "spec",
    "power": 53,
    "acc": 100,
    "pp": 12,
    "desc": "Poder bruto e energia intensa. Inicia como um pequeno pássaro de código."
  },
  "crimsoncut": {
    "name": "Crimson Cut",
    "type": "FLYING",
    "cat": "spec",
    "power": 49,
    "acc": 100,
    "pp": 10,
    "desc": "Poder bruto e energia intensa. Inicia como um pequeno pássaro de código."
  },
  "railsburst": {
    "name": "Rails Burst",
    "type": "FLYING",
    "cat": "spec",
    "power": 74,
    "acc": 100,
    "pp": 6,
    "desc": "Poder bruto e energia intensa. Inicia como um pequeno pássaro de código."
  },
  "hotfix": {
    "name": "Hot Fix",
    "type": "FLYING",
    "cat": "spec",
    "power": 37,
    "acc": 100,
    "pp": 5,
    "desc": "Poder bruto e energia intensa. Inicia como um pequeno pássaro de código.",
    "heal": 10
  },
  "aquaquery": {
    "name": "Aqua Query",
    "type": "GHOST",
    "cat": "spec",
    "power": 49,
    "acc": 100,
    "pp": 14,
    "desc": "Resistente e equilibrado. Controla água e aguenta batalhas longas."
  },
  "waveselect": {
    "name": "Wave Select",
    "type": "GHOST",
    "cat": "spec",
    "power": 41,
    "acc": 100,
    "pp": 12,
    "desc": "Resistente e equilibrado. Controla água e aguenta batalhas longas."
  },
  "oceanbackup": {
    "name": "Ocean Backup",
    "type": "GHOST",
    "cat": "spec",
    "power": 61,
    "acc": 100,
    "pp": 7,
    "desc": "Resistente e equilibrado. Controla água e aguenta batalhas longas."
  },
  "restoredata": {
    "name": "Restore Data",
    "type": "GHOST",
    "cat": "spec",
    "power": 33,
    "acc": 100,
    "pp": 5,
    "desc": "Resistente e equilibrado. Controla água e aguenta batalhas longas.",
    "heal": 12
  },
  "scriptblaze": {
    "name": "Script Blaze",
    "type": "FIRE",
    "cat": "phys",
    "power": 57,
    "acc": 100,
    "pp": 12,
    "desc": "Felino de fogo feito de JavaScript puro. Evolui queimando bugs."
  },
  "runtimeclaw": {
    "name": "Runtime Claw",
    "type": "FIRE",
    "cat": "phys",
    "power": 49,
    "acc": 100,
    "pp": 10,
    "desc": "Felino de fogo feito de JavaScript puro. Evolui queimando bugs."
  },
  "infernoloop": {
    "name": "Inferno Loop",
    "type": "FIRE",
    "cat": "phys",
    "power": 74,
    "acc": 100,
    "pp": 6,
    "desc": "Nasce como um cristal ardente, evoluindo para uma fera rubi indomável."
  },
  "hotreload": {
    "name": "Hot Reload",
    "type": "FIRE",
    "cat": "phys",
    "power": 33,
    "acc": 100,
    "pp": 5,
    "desc": "Nasce como um cristal ardente, evoluindo para uma fera rubi indomável.",
    "heal": 9
  },
  "rubygem": {
    "name": "Ruby Gem",
    "type": "CRYSTAL",
    "cat": "phys",
    "power": 57,
    "acc": 100,
    "pp": 12,
    "desc": "Nasce como um cristal ardente, evoluindo para uma fera rubi indomável."
  },
  "crystalclaw": {
    "name": "Crystal Claw",
    "type": "CRYSTAL",
    "cat": "phys",
    "power": 49,
    "acc": 100,
    "pp": 10,
    "desc": "Nasce como um cristal ardente, evoluindo para uma fera rubi indomável."
  },
  "struggle": {
    "name": "Sobrecarga",
    "type": "NORMAL",
    "cat": "phys",
    "power": 50,
    "acc": 100,
    "pp": 1,
    "recoil": 0.25,
    "desc": "Último recurso quando os PP acabam."
  }
};

// Status condition display data
const STATUS_INFO = {
  PSN: { name: 'PSN', text: 'envenenado' },
  BRN: { name: 'BRN', text: 'queimado' },
  PAR: { name: 'PAR', text: 'paralisado' },
  SLP: { name: 'SLP', text: 'adormecido' },
  FRZ: { name: 'FRZ', text: 'congelado' },
};
