/* DSMON — Identificação discreta dos edifícios na exploração.
 * Lê as portas/warps e os footprints de MAP_DECALS, sem modificar mapas,
 * placas, colisões, eventos ou qualquer dado de save.
 */
const BuildingLabels = (() => {
  const TILE = 16;
  const FADE_RATE = 5.3;
  const MAX_DISTANCE = 12;
  const alphaById = new Map();
  const definitions = new Map();
  let currentMap = null;
  let lastPaint = 0;
  let pixelFont = '';

  function textForDestination(id) {
    if (typeof id !== 'string') return null;
    if (id === 'house') return ['SUA CASA'];
    if (id === 'rexhouse') return ['CASA DO REX'];
    if (id === 'lab') return ['LABORATÓRIO'];
    if (id === 'healstone' || id.startsWith('center_')) {
      return ['CENTRO DE', 'RECUPERAÇÃO'];
    }
    if (id === 'shop1' || id.startsWith('shop_')) return ['LOJA'];
    if (id === 'gym' || id.startsWith('gym_')) return ['GINÁSIO'];
    return null; // Não identificar automaticamente casas sem função conhecida.
  }

  function entries(mapId) {
    if (definitions.has(mapId)) return definitions.get(mapId);
    const m = MAPS[mapId];
    const result = [];
    if (m?.outdoor) {
      for (const [i, decal] of (MAP_DECALS[mapId] || []).entries()) {
        const door = Object.entries(m.warps || {}).find(([xy, warp]) => {
          const [x, y] = xy.split(',').map(Number);
          return x >= decal.x0 && x <= decal.x1 &&
            y >= decal.y0 && y <= decal.y1 &&
            warp && textForDestination(warp.map);
        });
        if (!door) continue;
        const lines = textForDestination(door[1].map);
        const body = BUILDING_BODY[decal.img];
        if (!lines || !body) continue;
        const centerX = ((decal.x0 + decal.x1 + 1) / 2) * TILE + (decal.offsetX || 0);
        const roofTop = (decal.y1 + 1) * TILE - body.h;
        result.push({
          id: `${mapId}:${i}:${door[0]}`,
          lines,
          img: decal.img,
          centerX,
          roofTop,
          buildingBottom: (decal.y1 + 1) * TILE,
          doorX: Number(door[0].split(',')[0]),
          doorY: Number(door[0].split(',')[1]),
        });
      }
    }
    definitions.set(mapId, result);
    return result;
  }

  // Identificação discreta dos tiles de escada existentes nos dois andares.
  // Lê somente os tiles 'h' com warp; não altera o mapa nem o destino.
  const stairEntriesByMap = new Map();
  const stairOpacity = new Map();
  function staircaseEntries(mapId) {
    if (stairEntriesByMap.has(mapId)) return stairEntriesByMap.get(mapId);
    const definition = MAPS[mapId];
    const result = Object.keys(definition?.warps || {}).flatMap(key => {
      const [x, y] = key.split(',').map(Number);
      return definition.rows?.[y]?.[x] === 'h' ? [{ id: `${mapId}:${key}`, x, y }] : [];
    });
    stairEntriesByMap.set(mapId, result);
    return result;
  }

  function drawStaircaseLabels(ctx, mapId, camX, camY, viewW, viewH, player, dt) {
    const stairs = staircaseEntries(mapId);
    if (!stairs.length) return;
    ctx.save();
    ctx.font = fontForCanvas();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round';
    ctx.lineWidth = 1.8;
    const label = 'ESCADA';
    const width = ctx.measureText(label).width;
    for (const stair of stairs) {
      const dist = Math.abs(player.x - stair.x) + Math.abs(player.y - stair.y);
      const x = (stair.x + 0.5) * TILE - camX;
      const y = stair.y * TILE - 4 - camY;
      const visible = x - width / 2 >= 2 && x + width / 2 <= viewW - 2 &&
        y >= 5 && y <= viewH - 3;
      // Perto da escada (0–2 tiles), a indicação some e não atrapalha o warp.
      const target = visible && dist > 2 ? 1 : 0;
      const previous = stairOpacity.get(stair.id) || 0;
      const alpha = previous + (target - previous) * Math.min(1, dt * (target ? FADE_RATE : 16));
      stairOpacity.set(stair.id, alpha);
      if (alpha < .02 || !visible) continue;
      ctx.globalAlpha = Math.min(.94, alpha);
      ctx.strokeStyle = 'rgba(5,13,30,.98)';
      ctx.fillStyle = '#fff2cd';
      const px = Math.round(x * 2) / 2;
      const py = Math.round(y * 2) / 2;
      ctx.strokeText(label, px, py);
      ctx.fillText(label, px, py);
    }
    ctx.restore();
  }

  function fontForCanvas() {
    if (!pixelFont) {
      // A mesma variável usada no menu inicial, definida no CSS original.
      const value = getComputedStyle(document.documentElement).getPropertyValue('--font-pixel').trim();
      pixelFont = `5px ${value || '"Press Start 2P", "Trebuchet MS", Verdana, sans-serif'}`;
    }
    return pixelFont;
  }

  function draw(ctx, mapId, camX, camY, viewW, viewH, player, now = performance.now()) {
    // Somente exploração livre: não sobrepor diálogos, menus, batalhas e fades.
    if (!player || Game.mode !== 'overworld' || Game.busy) return;
    if (mapId !== currentMap) {
      alphaById.clear();
      lastPaint = 0;
      currentMap = mapId;
    }
    const list = entries(mapId);
    const dt = lastPaint ? Math.max(0, Math.min(.07, (now - lastPaint) / 1000)) : 1/60;
    lastPaint = now;
    drawStaircaseLabels(ctx, mapId, camX, camY, viewW, viewH, player, dt);
    if (!list.length) return;

    ctx.save();
    ctx.font = fontForCanvas();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';
    ctx.lineJoin = 'round';
    ctx.lineWidth = 1.7;
    const occupied = [];
    for (const [i, item] of list.entries()) {
      if (!GameAssets._ready(GameAssets._building(item.img))) continue;
      const x = item.centerX - camX;
      const bob = Math.sin(now / 570 + i * 0.8) * 1.1;
      const roofY = item.roofTop - camY;
      const rawTop = roofY - 6 + bob;
      // Se o topo do prédio estiver cortado pela câmera, manter a etiqueta
      // logo acima da parte visível do telhado, em vez de fazê-la desaparecer
      // quando o jogador se aproxima da porta.
      const top = Math.max(10 + (item.lines.length - 1) * 8, rawTop);
      const width = Math.max(...item.lines.map(s => ctx.measureText(s).width));
      const height = item.lines.length * 8;
      const distance = Math.abs(player.x - item.doorX) + Math.abs(player.y - item.doorY);
      const withinView = x - width/2 > 3 && x + width/2 < viewW - 3 &&
        item.buildingBottom - camY > 10 && roofY > -36 &&
        top - height >= 0 && top < viewH - 3;
      const target = withinView && distance <= MAX_DISTANCE ? 1 : 0;
      const prev = alphaById.get(item.id) || 0;
      const alpha = prev + (target - prev) * Math.min(1, dt * FADE_RATE);
      alphaById.set(item.id, alpha);
      if (alpha < .015 || !withinView) continue;
      const bounds = {x0:x-width/2-3,x1:x+width/2+3,y0:top-height,y1:top+2};
      // Não acumular duas etiquetas sobrepostas na mesma imagem.
      if (occupied.some(b => b.x0 < bounds.x1 && b.x1 > bounds.x0 && b.y0 < bounds.y1 && b.y1 > bounds.y0)) continue;
      occupied.push(bounds);
      ctx.globalAlpha = Math.min(.96, alpha);
      ctx.strokeStyle = 'rgba(5,13,30,.96)';
      ctx.fillStyle = '#fff2cd';
      item.lines.forEach((line, n) => {
        const px = Math.round(x * 2) / 2;
        const py = Math.round((top - (item.lines.length - n - 1) * 8) * 2) / 2;
        ctx.strokeText(line, px, py);
        ctx.fillText(line, px, py);
      });
    }
    ctx.restore();
  }

  return { draw, entries };
})();
