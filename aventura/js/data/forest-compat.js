/* Compatibilidade de saves anteriores ao redesenho da Floresta dos Algoritmos.
 * Altera somente a posição em mapas reformulados quando ela está numa parede,
 * objeto ou região inacessível. Nunca zera flags, inventário ou missões.
 */
const ForestCompat = (() => {
  const changedMaps = new Set(['floresta','hollow','forest_post']);
  const walk = (m,x,y) => Boolean(m && y>=0 && y<m.rows.length && x>=0 && x<m.rows[0].length &&
    !SOLID_TILES.has(m.rows[y][x]) && !(m.npcs||[]).some(n => n.x===x&&n.y===y));
  function connected(m, start) {
    const result = new Set(), q = [start];
    for (let i=0; i<q.length; i++) {
      const [x,y] = q[i],k=`${x},${y}`;
      if (result.has(k) || !walk(m,x,y)) continue;
      result.add(k);
      q.push([x+1,y],[x-1,y],[x,y+1],[x,y-1]);
    }
    return result;
  }
  function reconcile(p) {
    if (!p || !changedMaps.has(p.map)) return false;
    const m = MAPS[p.map];
    if (!m) return false;
    let origin = p.map==='floresta' ? [10,m.rows.length-1] : p.map==='hollow' ? [8,13] : [6,8];
    const reachable=connected(m,origin);
    let repositioned=false;
    if (!reachable.has(`${p.x},${p.y}`)) {
      const px=Number(p.x)||0,py=Number(p.y)||0;
      let best=null,bestDist=Infinity;
      for (const key of reachable) {
        const [x,y]=key.split(',').map(Number);
        if ((m.warps||{})[key]) continue; // do not spawn directly on a transition.
        const distance=Math.abs(px-x)+Math.abs(py-y);
        if(distance<bestDist){best=[x,y];bestDist=distance;}
      }
      if (best){[p.x,p.y]=best;repositioned=true;}
    }
    p.story ||= {};
    if (p.story.forestLayoutVersion !== 6) p.story.forestLayoutVersion=6;
    return repositioned;
  }
  return {reconcile,connected};
})();
