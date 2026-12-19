// ===== Type system: full Gen 3 type chart =====
const TYPES = {
  NORMAL:   { name: 'NORMAL',   color: '#a8a878' },
  FIRE:     { name: 'FOGO',     color: '#f08030' },
  WATER:    { name: 'ÁGUA',    color: '#6890f0' },
  ELECTRIC: { name: 'ELÉTRICO', color: '#f8d030' },
  GRASS:    { name: 'PLANTA',    color: '#78c850' },
  ICE:      { name: 'GELO',      color: '#98d8d8' },
  FIGHTING: { name: 'LUTADOR', color: '#c03028' },
  POISON:   { name: 'VENENO',   color: '#a040a0' },
  GROUND:   { name: 'TERRA',   color: '#e0c068' },
  FLYING:   { name: 'VOADOR',   color: '#a890f0' },
  PSYCHIC:  { name: 'PSÍQUICO',  color: '#f85888' },
  BUG:      { name: 'INSETO',      color: '#a8b820' },
  ROCK:     { name: 'PEDRA',     color: '#b8a038' },
  GHOST:    { name: 'FANTASMA',    color: '#705898' },
  DRAGON:   { name: 'DRAGÃO',   color: '#7038f8' },
  DARK:     { name: 'SOMBRIO',     color: '#705848' },
  STEEL:    { name: 'AÇO',    color: '#b8b8d0' },
};

// Central module guarantees the same 25 relations in both battle engines.
// Retain TYPES metadata for legacy statuses/moves; only five new types are official.
TYPES.CRYSTAL = {name:'CRISTAL', color:'#76e7dc'};
TYPES.FLYING.color='#8dccf5';
TYPES.GHOST.color='#ae87e9';
TYPES.DRAGON.color='#9189fa';
function typeEffectiveness(moveType, defenderTypes){
  return window.DSMONElements.multiplier(moveType,defenderTypes);
}
