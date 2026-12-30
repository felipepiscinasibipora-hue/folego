const serie = (n, f) => Array.from({ length: n }, (_, i) => f(i));
const figuras = ['folha', 'sol', 'flor', 'lua', 'gota', 'borboleta', 'estrela', 'broto'];
const sorteio = n => Math.floor(Math.random() * n);
function misturar(lista) {
  const copia = lista.slice();
  for (let i = copia.length - 1; i > 0; i--) {
    const j = sorteio(i + 1);
    [copia[i], copia[j]] = [copia[j], copia[i]];
  }
  return copia;
}
const svg = (corpo, caixa = '0 0 48 48') => `<svg viewBox="${caixa}" aria-hidden="true" focusable="false">${corpo}</svg>`;
const flor = serie(10, i => `<ellipse rx="8" ry="13" cy="-9" transform="rotate(${i * 36})" fill="#d0ecab" stroke="#fef8c3" stroke-width=".35" fill-opacity=".25"/>`).join('');
const desenhos = [
  '<path fill="#cceba0" d="M9 36Q0 9 39 5Q45 47 9 36"/><path d="M5 43 33 13M15 32l-1-10m8 3 9 1" stroke="#2d6747" fill="none" stroke-width="2.5"/>',
  `<circle cx="24" cy="24" r="11" fill="#ffd787"/><path stroke="#ffce71" stroke-width="3.5" stroke-linecap="round" d="${serie(8, i => `M${24+16*Math.cos(i*Math.PI/4)} ${24+16*Math.sin(i*Math.PI/4)}l${5*Math.cos(i*Math.PI/4)} ${5*Math.sin(i*Math.PI/4)}`).join('')}"/>`,
  `<g transform="translate(24 24)">${serie(6, i => `<ellipse rx="7" ry="12" cy="-10" fill="#ffa18a" transform="rotate(${60*i})"/>`).join('')}<circle r="7" fill="#ffe8a9"/></g>`,
  '<path fill="#fff0cb" d="M27 4a20 20 0 1 0 17 25A18 18 0 0 1 27 4"/><path fill="#ffe4a8" d="M35 7l2 6 6 2-6 2-2 6-2-6-6-2 6-2z"/>',
  '<path fill="#90d8ff" d="M24 3Q-5 42 24 44Q53 42 24 3"/><path d="M14 29q0 6 6 8" stroke="#e3f7fa" stroke-width="3" fill="none"/>',
  '<path fill="#ebc3fa" d="M24 23C-1-10-2 24 11 27C0 42 18 46 24 32C30 46 48 42 37 27C50 24 49-10 24 23"/><path d="M24 34V19L18 10M24 19L30 10" stroke="#734479" stroke-width="2" fill="none"/>',
  '<path fill="#f5d8a7" d="M24 2Q27 21 46 24Q27 27 24 46Q21 27 2 24Q21 21 24 2"/>',
  '<path fill="#79ddc4" d="M23 25Q3 26 4 10Q20 9 23 25M24 30Q21 5 44 5Q46 26 24 30"/><path d="M24 42V24" stroke="#79ddc4" stroke-width="3"/>'
];
const figura = i => svg(desenhos[i]);
const glifo = (n, x, y, tam = 30, giro = 0) => `<g transform="translate(${x} ${y}) rotate(${giro}) scale(${tam/48}) translate(-24 -24)">${desenhos[n]}</g>`;
const rosa = `<g transform="translate(24 24)">${flor}<circle r="4.5" fill="#fff4bf"/></g>`;

const botao = (k, t, classe = 'segunda') => `<button class="${classe}" data-j="${k}">${t}</button>`;
const posicao = (i, n) => `Linha ${Math.floor(i/n)+1}, coluna ${i%n+1}`;
function tabuleiro(qtd, col, titulo) {
  return `<div role="group" aria-label="${titulo}" class="j-grade" data-col="${col}" style="--col:${col}">${serie(qtd, i => `<button data-casa="${i}"></button>`).join('')}</div>`;
}
function casa(b, nome, conteudo, estado = '') {
  b.setAttribute('aria-label', nome);
  b.dataset.estado = estado;
  if (estado === 'ok') b.setAttribute('aria-disabled', 'true');
  else b.removeAttribute('aria-disabled');
  b.innerHTML = conteudo;
}

export { serie, figuras, sorteio, misturar, svg, figura, glifo, rosa, botao, posicao, tabuleiro, casa };
