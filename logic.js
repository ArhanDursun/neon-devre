// Neon Devre — bulmaca mantığı (tarayıcı ve test çözücüsü ortak kullanır)
// Karakterler:
// # duvar   . zemin   _ boşluk (sandıkla dolar)   @ oyuncu   B sandık   * veri parçası
// p plaka (tüm p'ler sandıkla dolunca D kapısı açılır)
// c / C camgöbeği plaka ve kapı (plakada sandık ya da oyuncu varken açık)
// m / M pembe plaka ve kapı
// > < ^ v lazer yayıcı   / \ ayna (içine yürüyünce döner)   R alıcı   Y lazer kapısı (tüm alıcılar yanınca açık)
// t ışınlanma pedi (çift)   E çıkış
export const DIRS = [[0, -1], [1, 0], [0, 1], [-1, 0]];
const EMIT = { '^': 0, '>': 1, 'v': 2, '<': 3 };
const REFL = { '/': [1, 0, 3, 2], '\\': [3, 2, 1, 0] };

export function parse(map) {
  const H = map.length, W = Math.max(...map.map(r => r.length));
  const base = new Array(W * H).fill('#');
  const crates = [], mirrorPos = [], mirrorInit = [], tele = [], emitters = [], recv = [];
  let player = -1, frag = -1, exit = -1;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const ch = map[y][x] || '#', i = y * W + x;
    if (ch === '@') { player = i; base[i] = '.'; }
    else if (ch === 'B') { crates.push(i); base[i] = '.'; }
    else if (ch === '*') { frag = i; base[i] = '.'; }
    else if (ch === '/' || ch === '\\') { mirrorPos.push(i); mirrorInit.push(ch); base[i] = 'X'; }
    else if (ch in EMIT) { emitters.push({ i, d: EMIT[ch] }); base[i] = 'L'; }
    else if (ch === 't') { tele.push(i); base[i] = 't'; }
    else if (ch === 'R') { recv.push(i); base[i] = 'R'; }
    else { base[i] = ch; if (ch === 'E') exit = i; }
  }
  const L = { W, H, base, mirrorPos, tele, emitters, recv, exit, frag };
  L.start = { p: player, b: crates.sort((a, b) => a - b), mi: mirrorInit.join(''), f: [], g: 0 };
  return L;
}

export const key = s => s.p + '|' + s.b.join(',') + '|' + s.mi + '|' + s.f.join(',');

export function derive(L, s) {
  const { W, H, base } = L, crate = new Set(s.b), filled = new Set(s.f);
  const occ = i => crate.has(i) || s.p === i;
  let allP = true, anyP = false, cOn = true, cAny = false, mOn = true, mAny = false;
  for (let i = 0; i < base.length; i++) {
    const ch = base[i];
    if (ch === 'p') { anyP = true; if (!crate.has(i)) allP = false; }
    else if (ch === 'c') { cAny = true; if (!occ(i)) cOn = false; }
    else if (ch === 'm') { mAny = true; if (!occ(i)) mOn = false; }
  }
  const open = { D: anyP && allP, C: cAny && cOn, M: mAny && mOn, Y: false };
  const mirror = {}; L.mirrorPos.forEach((p, k) => mirror[p] = s.mi[k]);
  const isOpen = (i, ch) => open[ch] || occ(i);
  // lazer
  const hit = new Set(), beams = [];
  for (const e of L.emitters) {
    let x = e.i % W, y = (e.i / W) | 0, d = e.d; const path = [[x, y]];
    for (let n = 0; n < 400; n++) {
      x += DIRS[d][0]; y += DIRS[d][1];
      if (x < 0 || y < 0 || x >= W || y >= H) { path.push([x, y]); break; }
      const i = y * W + x, ch = base[i];
      if (ch === '#' || ch === 'L' || crate.has(i)) { path.push([x, y, 1]); break; }
      if ((ch === 'D' || ch === 'C' || ch === 'M' || ch === 'Y') && !isOpen(i, ch)) { path.push([x, y, 1]); break; }
      if (ch === 'R') { hit.add(i); path.push([x, y, 2]); break; }
      if (ch === 'X') { path.push([x, y]); d = REFL[mirror[i]][d]; }
    }
    beams.push(path);
  }
  open.Y = L.recv.length > 0 && L.recv.every(r => hit.has(r));
  return { open, hit, beams, crate, filled, mirror, isOpen: (i, ch) => open[ch] || occ(i) };
}

function passable(L, D, i, forCrate) {
  const ch = L.base[i];
  if (ch === '#' || ch === 'L' || ch === 'R' || ch === 'X') return false;
  if (ch === '_') return D.filled.has(i);
  if ((ch === 'D' || ch === 'C' || ch === 'M' || ch === 'Y') && !D.isOpen(i, ch)) return false;
  if (forCrate && ch === 'E') return false;
  return true;
}

// Bir yöne hareket: { s, ev:[...] } ya da null
export function step(L, s, d) {
  const { W, H } = L, D = derive(L, s);
  const x = s.p % W, y = (s.p / W) | 0, nx = x + DIRS[d][0], ny = y + DIRS[d][1];
  if (nx < 0 || ny < 0 || nx >= W || ny >= H) return null;
  const t = ny * W + nx, ev = [];
  const k = L.mirrorPos.indexOf(t);
  if (k >= 0) {
    const mi = s.mi.slice(0, k) + (s.mi[k] === '/' ? '\\' : '/') + s.mi.slice(k + 1);
    return { s: { ...s, mi }, ev: ['rotate'], at: t };
  }
  let b = s.b, f = s.f;
  if (D.crate.has(t)) {
    const x2 = nx + DIRS[d][0], y2 = ny + DIRS[d][1];
    if (x2 < 0 || y2 < 0 || x2 >= W || y2 >= H) return null;
    const t2 = y2 * W + x2;
    if (D.crate.has(t2)) return null;
    const ch2 = L.base[t2];
    if (ch2 === '_' && !D.filled.has(t2)) {
      b = b.filter(c => c !== t); f = [...f, t2].sort((a, c) => a - c); ev.push('fill');
    } else {
      if (!passable(L, D, t2, true)) return null;
      b = b.map(c => c === t ? t2 : c).sort((a, c) => a - c); ev.push('push');
    }
  } else if (!passable(L, D, t, false)) return null;
  let p = t;
  if (L.base[t] === 't' && L.tele.length === 2) {
    const o = L.tele[0] === t ? L.tele[1] : L.tele[0];
    if (!b.includes(o)) { p = o; ev.push('tele'); }
  }
  const g = s.g || (p === L.frag ? 1 : 0);
  if (g && !s.g) ev.push('frag');
  if (p === L.exit) ev.push('win');
  if (!ev.length) ev.push('move');
  return { s: { p, b, mi: s.mi, f, g }, ev };
}

// En kısa çözüm (BFS); test ve "hedef hamle" için
export function solve(L, limit = 400000) {
  const q = [L.start], seen = new Map([[key(L.start), null]]);
  let head = 0;
  while (head < q.length && seen.size < limit) {
    const s = q[head++];
    for (let d = 0; d < 4; d++) {
      const r = step(L, s, d); if (!r) continue;
      const k = key(r.s); if (seen.has(k)) continue;
      seen.set(k, [key(s), d]);
      if (r.ev.includes('win')) {
        const path = [d]; let pk = key(s);
        while (seen.get(pk)) { const [pp, dd] = seen.get(pk); path.unshift(dd); pk = pp; }
        return { moves: path.length, path, explored: seen.size };
      }
      q.push(r.s);
    }
  }
  return null;
}
