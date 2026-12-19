// ===== Item data (FireRed-style names, effects, prices) =====
// kind: 'heal' (restore HP), 'cure' (status), 'orb' (capture device)
// cures: list of statuses removed ('ALL' = any)
const ITEMS = {
  potion:       { name: 'Poção',        kind: 'heal', amount: 20,  price: 300,
                  desc: 'Medicamento que recupera 20 pontos de vida.' },
  superpotion:  { name: 'Superpoção',  kind: 'heal', amount: 50,  price: 700,
                  desc: 'Medicamento que recupera 50 pontos de vida.' },
  antidote:     { name: 'Antídoto',      kind: 'cure', cures: ['PSN'], price: 100,
                  desc: 'Cura o envenenamento de um DSMON.' },
  paralyzeheal: { name: 'Cura Paralítica', kind: 'cure', cures: ['PAR'], price: 200,
                  desc: 'Cura a paralisia de um DSMON.' },
  awakening:    { name: 'Despertar',     kind: 'cure', cures: ['SLP'], price: 250,
                  desc: 'Acorda um DSMON adormecido.' },
  burnheal:     { name: 'Cura Queimadura',     kind: 'cure', cures: ['BRN'], price: 250,
                  desc: 'Cura a queimadura de um DSMON.' },
  iceheal:      { name: 'Cura Gelo',      kind: 'cure', cures: ['FRZ'], price: 250,
                  desc: 'Descongela um DSMON.' },
  fullheal:     { name: 'Cura Total',     kind: 'cure', cures: ['ALL'], price: 600,
                  desc: 'Cura todos os efeitos de estado.' },
  ether:        { name: 'Éter', kind: 'pp', amount: 10, price: 1200,
                  desc: 'Restaura até 10 PP de um ataque de um DSMON.' },
  pokeball:     { name: 'Cápsula DSMON',     kind: 'orb', rate: 1.0, price: 200,
                  desc: 'Cápsula usada para capturar DSMONs selvagens.' },
  greatball:    { name: 'Cápsula Plus',    kind: 'orb', rate: 1.5, price: 600,
                  desc: 'Cápsula avançada que facilita a captura.' },
};

// What the shop sells, in display order.
const SHOP_STOCK = [
  'potion', 'superpotion', 'pokeball', 'greatball',
  'antidote', 'paralyzeheal', 'awakening', 'burnheal', 'iceheal', 'fullheal', 'ether',
];

// PP reais de cada golpe (já existentes nas criaturas e nos saves).
// Operação única e síncrona: não consome Éter em cancelamentos ou golpes completos.
const EtherItem = Object.freeze({
  status(creature, index) {
    const move = creature?.moves?.[index];
    const definition = move && MOVES[move.id];
    if (!definition) return null;
    const savedMax = Number(move.maxPp);
    const max = Number.isFinite(savedMax) && savedMax > 0 ? Math.floor(savedMax) : definition.pp;
    const current = move.pp == null ? max : Math.max(0, Math.min(max, Math.floor(Number(move.pp) || 0)));
    return { move, name: definition.name, max, current, missing: max - current };
  },
  canUse(creature, index) {
    const s = this.status(creature, index);
    return Boolean(s && s.missing > 0);
  },
  restore(bag, creature, index) {
    if (!bag || !Number.isInteger(index) || !(Number(bag.ether) > 0))
      return { ok: false, reason: 'Nenhum Éter disponível!' };
    const s = this.status(creature, index);
    if (!s) return { ok: false, reason: 'Ataque inválido!' };
    if (!s.missing) return { ok: false, reason: 'Este ataque já possui todos os seus PP!' };
    const recovered = Math.min(ITEMS.ether.amount, s.missing);
    s.move.maxPp = s.max;
    s.move.pp = s.current + recovered;
    bag.ether = Math.floor(Number(bag.ether)) - 1;
    return { ok: true, recovered, current: s.move.pp, max: s.max, name: s.name };
  },
});
