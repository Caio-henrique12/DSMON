// GIFs de todas as espécies DSMON — sem arquivos de sprites dos Pokémon.
const DSMON_ART = {
  "pythos": {
    "idle": "../assets/dsmons/Pythos/idle/PythosShowdown.gif",
    "attack": "../assets/dsmons/Pythos/idle/PythosShowdown.gif"
  },
  "python": {
    "idle": "../assets/dsmons/Python/idle/PythonShowdown.gif",
    "attack": "../assets/dsmons/Python/attack/PythonAttack.gif"
  },
  "pydra": {
    "idle": "../assets/dsmons/Pydra/idle/PydraShowdown.gif",
    "attack": "../assets/dsmons/Pydra/attack/PydraAttack.gif"
  },
  "phplume": {
    "idle": "../assets/dsmons/Phplume/idle/PhplumeShowdown.gif",
    "attack": "../assets/dsmons/Phplume/attack/PhplumeAttack.gif"
  },
  "phavion": {
    "idle": "../assets/dsmons/Phavion/idle/PhavionShowdown.gif",
    "attack": "../assets/dsmons/Phavion/attack/PhavionAttack.gif"
  },
  "phyperion": {
    "idle": "../assets/dsmons/Phyperion/idle/PhyperionShowdown.gif",
    "attack": "../assets/dsmons/Phyperion/attack/PhyperionAttack.gif"
  },
  "javaffe": {
    "idle": "../assets/dsmons/Javaffe/idle/Javaffe_Showdown.gif",
    "attack": "../assets/dsmons/Javaffe/attack/Javaffe_Attack.gif"
  },
  "codewisp": {
    "idle": "../assets/dsmons/Codeswisp/idle/Codeswisp_showdown.gif",
    "attack": "../assets/dsmons/Codeswisp/attack/CodeswispAttack.gif"
  },
  "scriptail": {
    "idle": "../assets/dsmons/Scriptail/idle/ScriptailShowdown.gif",
    "attack": "../assets/dsmons/Scriptail/attack/ScripTailAttack.gif"
  },
  "stackonix": {
    "idle": "../assets/dsmons/Stackonix/idle/StackonixShowdown.gif",
    "attack": "../assets/dsmons/Stackonix/attack/StackonixAttack.gif"
  },
  "rubynx": {
    "idle": "../assets/dsmons/Rubynx/idle/RubynxShowdown.gif",
    "attack": "../assets/dsmons/Rubynx/attack/RubynxAttack.gif"
  },
  "rubyxel": {
    "idle": "../assets/dsmons/Rubyxel/idle/RubyxelShowdown.gif",
    "attack": "../assets/dsmons/Rubyxel/attack/RubyxelAttack.gif"
  },
  "rubyrion": {
    "idle": "../assets/dsmons/Rubyrion/idle/RubyrionShowdown.gif",
    "attack": "../assets/dsmons/Rubyrion/attack/RubyrionAttack.gif"
  }
};
const ITEM_ICON_FILE = {pokeball:'poke-ball', greatball:'great-ball', potion:'potion', superpotion:'super-potion', antidote:'antidote', paralyzeheal:'paralyze-heal', awakening:'awakening', burnheal:'burn-heal', iceheal:'ice-heal', fullheal:'full-heal', ether:'ether'};
// ---------- Overworld tileset slicing (Pokemon-Obsidian sheets) ----------
// Source tiles are 32px, drawn onto the 16px logical grid (2:1 downscale).
// Entry: s = sheet key, x/y/w/h = source rect, base = tile drawn underneath
// (for transparent / tall art), ball = pedestal ball-icon overlay.
// Entries taller than 32px extend upward over the tile above (trees, shelves).
const TILE_SRC_OUT = {
  '.': { s: 'outdoor', x: 0, y: 0, w: 32, h: 32 },
  ':': { s: 'outdoor', x: 32, y: 96, w: 32, h: 32 },
  't': { s: 'outdoor', x: 0, y: 2880, w: 32, h: 32, base: '.' },
  'T': { s: 'outdoor', x: 192, y: 32, w: 32, h: 64, base: '.' },
  'W': { s: 'outdoor', x: 32, y: 1056, w: 32, h: 32 },
  'F': { s: 'flowers', x: 0, y: 0, w: 32, h: 32, base: '.' },
  'f': { s: 'outdoor', x: 32, y: 768, w: 32, h: 32, base: '.' },
  's': { s: 'outdoor', x: 128, y: 96, w: 32, h: 32, base: '.' },
};
const TILE_SRC_IN = {
  '_': { s: 'indoor', x: 0, y: 1056, w: 32, h: 32 },
  'w': { s: 'indoor', x: 0, y: 64, w: 32, h: 32 },
  'k': { s: 'indoor', x: 96, y: 1192, w: 32, h: 32 },
  'm': { s: 'indoor', x: 8, y: 928, w: 32, h: 32, base: '_' },
  'B': { s: 'indoor', x: 96, y: 480, w: 32, h: 48, base: '_' },
  'h': { s: 'indoor', x: 208, y: 680, w: 32, h: 32, base: '_' },
  'b': { s: 'indoor', x: 0, y: 608, w: 32, h: 64, base: '_' },
  'G': { s: 'indoor', x: 32, y: 608, w: 32, h: 64, base: '_' },
  'H': { s: 'indoor', x: 176, y: 1232, w: 32, h: 48, base: '_' },
  'n': { s: 'indoor', x: 32, y: 1280, w: 32, h: 32, base: '_' },
  'O': { s: 'outdoor', x: 224, y: 1088, w: 32, h: 32, base: '_' },
  '1': { s: 'indoor', x: 0, y: 400, w: 32, h: 32, base: '_', ball: true },
  '2': { s: 'indoor', x: 0, y: 400, w: 32, h: 32, base: '_', ball: true },
  '3': { s: 'indoor', x: 0, y: 400, w: 32, h: 32, base: '_', ball: true },
};

// Opaque body of each building image (measured; the files carry transparent
// shadow padding right/bottom). All anchoring and collision use the BODY so
// buildings sit flush on their door row with no invisible walls.
const BUILDING_BODY = {
  house:  { x: 0, y: 9,  w: 80, h: 89 },
  center: { x: 0, y: 12, w: 64, h: 87 },
  mart:   { x: 0, y: 4,  w: 64, h: 79 },
  // Variantes completas que JÁ EXISTEM no pacote original do DSMON.
  // Dimensões do corpo iguais às famílias originais: portas/colisões preservadas.
  house_portos: { x: 0, y: 9, w: 80, h: 89 },
  house_league: { x: 0, y: 9, w: 80, h: 89 },
  center_protocolia: { x: 0, y: 12, w: 64, h: 87 },
};

// Whole-building images drawn over grassed footprints (tile rects).
// The body is anchored bottom-center on the footprint; every tile the body
// covers by >=8px becomes solid (except the 'D' door tile).
const MAP_DECALS = {
  hometown: [
    { img: 'house', x0: 2, y0: 5, x1: 6, y1: 7, detail: 'home' },    // residência do jogador: telhado terracota, jardim
    { img: 'house_portos', x0: 13, y0: 5, x1: 17, y1: 7, detail: 'rex' }, // residência do REX: telhado azul, flor decorativa ao lado
    { img: 'center_protocolia', x0: 8, y0: 15, x1: 12, y1: 17, offsetX: 12, detail: 'lab' }, // laboratório: fachada técnica triangular
  ],
  stonegate: [
    { img: 'house_league', x0: 5, y0: 5, x1: 11, y1: 7, detail: 'gym' },  // ginásio com fachada diferenciada
    { img: 'center', x0: 2, y0: 11, x1: 6, y1: 13 },   // healing center
    { img: 'mart', x0: 13, y0: 11, x1: 17, y1: 13 },   // mart
  ],
};

// RMXP-style charsets: 4 frames per row, rows = down / left / right / up.
const CHAR_ROW = { down: 0, left: 1, right: 2, up: 3 };
const CHAR_FILES = ['player', 'parent', 'prof', 'rival', 'leader', 'hiker',
  'leader_algoritmia', 'leader_databurgh', 'leader_cifraria', 'leader_protocolia',
  'leader_portos', 'leader_kernelcity', 'leader_terminalcity',
  'clerk', 'nurse', 'scout', 'picnic', 'villager', 'villager2',
  'villager_azul', 'villager_verde', 'villager2_turquesa', 'villager2_violeta', 'scout_vermelho', 'scout_verde', 'picnic_azul', 'picnic_roxo', 'hiker_azul', 'hiker_verde'];

const GameAssets = {
  // Lazily populated caches — an Image is created the first time something
  // actually needs it (current map's sheets, on-screen NPC kinds, the
  // species in the active battle...), never all at once at boot.
  front: {}, back: {}, attack: {}, items: {},
  sheets: {}, chars: {}, buildings: {}, battleBg: null,

  init() { /* everything loads on demand */ },
  landscapeBackground(id) {
    const allowed=["floresta", "hollow", "route2", "algoritmia", "tunnel", "databurgh", "cryptpath", "cifraria", "coast", "protocolia", "coralroute", "portos", "corepath", "nullbase", "kernelcity", "finalroute", "terminalcity", "victoryroad", "league", "archiveisland"];
    if(!allowed.includes(id)) return null;
    const img=this._lazy(this.sheets,'landscape-'+id,`assets/overworld/landscape_${id}.png`);
    return this._ready(img)?img:null;
  },
  roomBackground(id) {
    const img = this._lazy(this.sheets, 'room-'+id, `assets/overworld/room_${id}.png`);
    return this._ready(img) ? img : null;
  },

  _lazy(store, key, src) {
    let img = store[key];
    if (!img) {
      img = new Image();
      img.src = src;
      store[key] = img;
    }
    return img;
  },

  _ready(img) { return !!(img && img.complete && img.naturalWidth > 0); },

  // Image or null (caller falls back to the code-drawn sprite).
  // Pass shiny=true for the shiny palette variant.
  frontFor(species) {
    const file = DSMON_ART[species]?.idle;
    if (!file) return null;
    const i = this._lazy(this.front, species, file);
    return this._ready(i) ? i : null;
  },
  backFor(species) {
    // O ZIP do DSMON fornece a mesma arte para ambas as perspectivas.
    return this.frontFor(species);
  },
  attackFor(species) {
    const file = DSMON_ART[species]?.attack;
    if (!file) return this.frontFor(species);
    const img = this._lazy(this.attack, species, file);
    return this._ready(img) ? img : this.frontFor(species);
  },
  itemIconUrl(itemId) {
    const file = ITEM_ICON_FILE[itemId];
    return file ? `assets/items/${file}.png` : null;
  },
  itemIconImg(itemId) {
    const file = ITEM_ICON_FILE[itemId];
    if (!file) return null;
    const i = this._lazy(this.items, itemId, `assets/items/${file}.png`);
    return this._ready(i) ? i : null;
  },
  battleBackground() {
    if (!this.battleBg) { this.battleBg = new Image(); this.battleBg.src = 'assets/battle/back_grass.png'; }
    return this._ready(this.battleBg) ? this.battleBg : null;
  },
  _sheet(key) { return this._lazy(this.sheets, key, `assets/overworld/${key}.png`); },
  _building(key) { return this._lazy(this.buildings, key, `assets/overworld/${key}.png`); },
  // Acessórios de fachadas: sprites licenciados já presentes no projeto.
  // Não editam a matriz do mapa e não criam colisões, NPCs ou novas entradas.
  buildingAccessories: {},
  _accessory(key) {
    const allowed = { flowers: 'flowers.png', barrel: 'barrel.png' };
    if (!allowed[key]) return null;
    return this._lazy(this.buildingAccessories, key,
      `assets/overworld/building-accessories/${allowed[key]}`);
  },
  drawBuildingAccessories(ctx, mapId, camX, camY) {
    const map = MAPS[mapId];
    if (!map?.outdoor) return;
    for (const d of (MAP_DECALS[mapId] || [])) {
      // Posições relativas aos próprios edifícios, nunca ao viewport.
      const placements = d.detail === 'home' ? [
        [d.x0 + 1, d.y1 + 1, 'flowers'],
        [d.x1 - 1, d.y1 + 1, 'flowers'],
      ] : d.detail === 'rex' ? [
        [d.x0 + 1, d.y1 + 1, 'flowers'],
      ] : d.detail === 'lab' ? [
        [d.x0 + 1, d.y1 + 1, 'flowers'],
      ] : [];
      for (const [x, y, kind] of placements) {
        if (map.rows[y]?.[x] !== '.') continue;
        if (map.warps?.[`${x},${y}`] || map.signs?.[`${x},${y}`]) continue;
        if (map.npcs?.some(n => n.x === x && n.y === y)) continue;
        const sprite = this._accessory(kind);
        if (this._ready(sprite)) ctx.drawImage(sprite, x * 16 - camX, y * 16 - camY, 16, 16);
      }
    }
  },

  // ----- tileset tiles -----
  // Draws ch at (dx,dy) on the 16px grid. Returns false to request the
  // code-drawn fallback (sheet not ready or char unmapped).
  drawTile(ctx, ch, dx, dy, indoor) {
    const e = (indoor ? TILE_SRC_IN : TILE_SRC_OUT)[ch];
    if (!e) return false;
    const sheet = this._sheet(e.s);
    if (!this._ready(sheet)) return false;
    if (e.base && !this.drawTile(ctx, e.base, dx, dy, indoor)) return false;
    const dh = e.h / 2;
    ctx.drawImage(sheet, e.x, e.y, e.w, e.h, dx, dy + 16 - dh, 16, dh);
    if (e.ball) {
      const ball = this.itemIconImg('pokeball');
      if (ball) ctx.drawImage(ball, dx + 3, dy - 4, 10, 10);
    }
    return true;
  },

  // ----- building decals -----
  _decalAt(mapId, x, y) {
    return (MAP_DECALS[mapId] || []).find(d =>
      x >= d.x0 && x <= d.x1 && y >= d.y0 && y <= d.y1) || null;
  },

  // True when a ready building image hides this tile (renderer draws grass).
  tileCovered(mapId, x, y) {
    const d = this._decalAt(mapId, x, y);
    return !!(d && this._ready(this._building(d.img)));
  },

  // Tile span the building BODY occupies (measured opaque bounds — the
  // files carry transparent shadow padding that must not block tiles).
  // A tile counts only when the body covers >=8px of it.
  _visualSpan(d) {
    if (!this._ready(this._building(d.img))) return null;
    if (!d._span) {
      const b = BUILDING_BODY[d.img];
      const cx = ((d.x0 + d.x1 + 1) / 2) * 16 + (d.offsetX || 0);
      d._span = {
        x0: Math.floor((cx - b.w / 2 + 8) / 16),
        x1: Math.floor((cx + b.w / 2 - 8) / 16),
        y0: d.y1 - Math.ceil((b.h - 8) / 16) + 1,
        y1: d.y1,
      };
    }
    return d._span;
  },

  // Collision: any tile under a building body is solid (doors are exempted
  // by the caller so warps stay enterable).
  decalSolid(mapId, x, y) {
    for (const d of (MAP_DECALS[mapId] || [])) {
      const s = this._visualSpan(d);
      if (s && x >= s.x0 && x <= s.x1 && y >= s.y0 && y <= s.y1) return true;
    }
    return false;
  },

  drawDecals(ctx, mapId, camX, camY) {
    for (const d of (MAP_DECALS[mapId] || [])) {
      const img = this._building(d.img);
      if (!this._ready(img)) continue;
      const b = BUILDING_BODY[d.img];
      const cx = ((d.x0 + d.x1 + 1) / 2) * 16 + (d.offsetX || 0);
      const bottom = (d.y1 + 1) * 16;
      // body bottom-center sits on the footprint's bottom edge
      ctx.drawImage(img,
        Math.round(cx - (b.x + b.w / 2) - camX),
        bottom - (b.y + b.h) - camY);
    }
    this.drawBuildingAccessories(ctx, mapId, camX, camY);
  },

  // ----- character walk sheets -----
  // Draws the actor anchored at the feet of tile-pixel (px,py), at NATIVE
  // resolution (source 32px art = 16 logical px on the 2x canvas — crisp,
  // and the same body-to-tile proportions as the source game).
  // frame: 0..3 walk cycle (0 = idle). Returns false for drawn fallback.
  drawActor(ctx, kind, facing, frame, px, py) {
    if (kind === 'player') {
      const selected=typeof Game!=='undefined' ? Game.player?.characterAppearance?.model : null;
      if (selected && CHAR_FILES.includes(selected)) kind=selected;
    }
    if (!CHAR_FILES.includes(kind)) return false;
    const img = this._lazy(this.chars, kind, `assets/characters/${kind}.png`);
    if (!this._ready(img)) return false;
    const fw = img.width / 4, fh = img.height / 4;
    const row = CHAR_ROW[facing] !== undefined ? CHAR_ROW[facing] : 0;
    const dw = fw / 2, dh = fh / 2;
    // half-logical-pixel rounding = whole device pixels on the 2x canvas
    const dx = Math.round((px + 8 - dw / 2) * 2) / 2;
    const dy = Math.round((py + 17 - dh) * 2) / 2;
    ctx.drawImage(img, frame * fw, row * fh, fw, fh, dx, dy, dw, dh);
    return true;
  },

  // ----- background warm-up -----
  // Kicks off every download AFTER boot so nothing waits on page load but
  // everything is cached by the time it's needed. Accessors stay lazy-safe.
  preloadAll() {
    for (const species of Object.keys(DSMON_ART)) {
      this.frontFor(species); this.backFor(species); this.attackFor(species);
    }
    for (const id of Object.keys(ITEM_ICON_FILE)) this.itemIconImg(id);
    for (const s of ['outdoor', 'indoor', 'flowers']) this._sheet(s);
    for(const id of ['bedroom','house','rexhouse','lab','healstone','shop1','gym']) this.roomBackground(id);
    for (const b of ['house', 'center', 'mart']) this._building(b);
    for (const kind of CHAR_FILES) this._lazy(this.chars, kind, `assets/characters/${kind}.png`);
    this.battleBackground();
  },
};
