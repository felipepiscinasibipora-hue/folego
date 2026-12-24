// Quebra-cabeça de ligar galhos: uma árvore aleatória no tabuleiro, com as peças giradas. Sem tempo e sem derrota.
const V = [[0, -1], [1, 0], [0, 1], [-1, 0]]; // cima, direita, baixo, esquerda
export function novoTabuleiro(n = 4, sorte = Math.random) {
  const b = Array(n * n).fill(0), vistos = new Set([0]), pilha = [0];
  while (pilha.length) { const i = pilha.at(-1), x = i % n, y = (i / n) | 0, op = V.map(([a, c], d) => [x + a, y + c, d]).filter(([a, c]) => a >= 0 && c >= 0 && a < n && c < n && !vistos.has(c * n + a)); if (!op.length) { pilha.pop(); continue; } const [a, c, d] = op[Math.floor(sorte() * op.length)], j = c * n + a; b[i] |= 1 << d; b[j] |= 1 << ((d + 2) % 4); vistos.add(j); pilha.push(j); }
  const t = { n, p: b.map(m => ({ m, giro: Math.floor(sorte() * 4) })) }; while (ligados(t).size > n * n * .6) t.p[Math.floor(sorte() * t.p.length)].giro++; return t;
}
const abertos = p => { const g = p.giro % 4; return ((p.m << g) | (p.m >> (4 - g))) & 15; };
/** Peças unidas ao canto de cima, por encaixe dos dois lados. */
export function ligados({ n, p }) { const s = new Set([0]), f = [0]; while (f.length) { const i = f.pop(), x = i % n, y = (i / n) | 0; V.forEach(([a, c], d) => { const X = x + a, Y = y + c, j = Y * n + X; if (X < 0 || Y < 0 || X >= n || Y >= n || s.has(j) || !(abertos(p[i]) & 1 << d) || !(abertos(p[j]) & 1 << (d + 2) % 4)) return; s.add(j); f.push(j); }); } return s; }
export const desenharPeca = ({ m }) => { const P = [[50, -2], [102, 50], [50, 102], [-2, 50]], l = [0, 1, 2, 3].filter(d => m & 1 << d); let s = l.length === 2 && (l[1] - l[0]) % 2 ? `<path d="M${P[l[0]]}Q50 50 ${P[l[1]]}"/>` : l.map(d => `<path d="M50 50L${P[d]}"/>`).join(''); if (l.length === 1) s += '<circle cx="50" cy="50" r="21"/>'; return `<svg viewBox="0 0 100 100" aria-hidden="true">${s}</svg>`; };
desenharPeca.lados = p => ['cima', 'direita', 'baixo', 'esquerda'].filter((_, d) => abertos(p) & 1 << d).join(' e ');
