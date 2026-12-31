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
// Pequenas gravuras. Sem IDs, pois a mesma peça pode aparecer várias vezes.
const radial = (n,desenho) => serie(n,i=>`<g transform="rotate(${360*i/n})">${desenho}</g>`).join('');
const flor = radial(12,'<path d="M0 0Q-8-15 0-23Q8-15 0 0" fill="#ace7cf" fill-opacity=".63" stroke="#fff3ab" stroke-width=".42"/><path d="M0-4Q-3-13 0-21Q2-10 0-4" fill="#fff3b3"/><circle cy="-17" r=".73" fill="#267975"/>')+radial(6,'<path fill="#318b87" d="M0-2Q-6-8 0-14Q6-8 0-2"/><path fill="#a1f6cc" d="M0-3L-1-9L0-13L1-9Z"/>');
const asa = '<path d="M23 21C12 6 0 1 2 15Q3 24 10 26C0 38 18 46 24 31Z" fill="#a986e4" stroke="#ffdada"/><path fill="#602e82" d="M21 23Q1-1 5 17Q7 25 21 23M21 26Q7 23 10 34Q15 41 21 26"/><path fill="#ffa4bf" d="M20 22Q3 8 10 19L17 22ZM10 28Q9 34 19 28Z"/><circle cx="14" cy="33" r="2.8" fill="#ffda88"/><path d="M4 12l1 2m2 7 2 1m0-11 3 2" stroke="#fffbd9" stroke-width="1.5"/>';
const desenhos = [
  '<path fill="#a7eb84" stroke="#defa9b" d="M9 36Q0 9 39 5Q45 47 9 36"/><path fill="#65bd7b" d="M10 35Q40 40 39 6Z"/><path d="M5 43 36 9M14 33l-2-11m8 5-2-11m6 7-1-10m-9 20 11 1m-5-7 13 1m-7-7h9" stroke="#256044" fill="none" stroke-width="1.7"/>',
  `<g transform="translate(24 24)">${radial(12,'<path fill="#ffb553" stroke="#ffcd68" d="M0-15L-1.4-17L0-22L1.4-17Z"/>')}<circle r="12.7" fill="#ff994c"/><circle cy="-1" r="11.3" fill="#ffda72"/><path fill="#fff1a0" d="M-9 1Q-8-11 4-9Q-4-5-9 1"/></g>`,
  `<g transform="translate(24 24)">${radial(6,'<path fill="#ff8a78" stroke="#ffaf85" stroke-width=".8" d="M0-2C-17-17-2-24 0-20C8-26 15-13 0-2"/><path fill="#d45045" d="M0-2Q-8-11-3-17L0-9L3-15Q6-8 0-2"/><path d="M-6-16Q-4-21-1-19" stroke="#ffc594" stroke-width="1.5" fill="none"/>')}<circle r="7" fill="#ffce62"/><circle cy="-1.5" r="4.5" fill="#fff3b0"/></g>`,
  '<path fill="#ffce82" d="M27 4a20 20 0 1 0 17 25A18 18 0 0 1 27 4"/><path fill="#fff0cb" d="M27 4C2 7 8 50 42 31Q19 29 27 4"/><path fill="#ffe4a8" d="M35 6l2 7 6 2-6 2-2 6-2-6-6-2 6-2z"/><g fill="#c58240" opacity=".38"><circle cx="17" cy="22" r="3"/><circle cx="21" cy="29" r="1.7"/></g>',
  '<path fill="#52b8ea" stroke="#a6eaf9" d="M24 3Q-5 42 24 44Q53 42 24 3"/><path d="M24 9Q8 34 21 36Q29 33 24 9" fill="#84e7fe"/><path d="M17 24q-5 8 0 11" stroke="#e3f7fa" stroke-linecap="round" stroke-width="3" fill="none"/><path d="M34 32q-2 9-10 8" stroke="#a0fff0" stroke-width="2" fill="none"/>',
  asa+'<g transform="translate(48 0) scale(-1 1)">'+asa+'</g><path d="M24 34V19L18 10M24 19L30 10" stroke="#ffdb9b" stroke-width="1.8" stroke-linecap="round" fill="none"/><ellipse cx="24" cy="26" rx="2.1" ry="9.5" fill="#432249"/>',
  `<g transform="translate(24 24)">${radial(4,'<path d="M0-22Q2-3 22 0H0" fill="#ffd38c"/><path d="M0-22Q-3-3-22 0H0" fill="#fff1ac"/><circle cx="10" cy="-10" r="1.25" fill="#ffee9f"/>')}<circle r="4" fill="#fffde4"/></g>`,
  '<path fill="#85edbd" stroke="#aaefc5" d="M23 25Q3 26 4 10Q20 9 23 25M24 30Q21 5 44 5Q46 26 24 30"/><path d="M23 26 6 11Q19 12 23 26M24 31 43 6Q44 24 24 31" fill="#33bfa6"/><path d="M24 42V24" stroke="#79ddc4" stroke-width="3"/><path d="M7 12 24 26M24 30 41 9" stroke="#147260" stroke-width="1.8"/>'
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
  // Mantenha a arte das casas inalteradas para não reiniciar animações.
  if (b.getAttribute('aria-label')===nome && b.dataset.estado===estado && b._arte===conteudo) return;
  b._arte=conteudo;
  b.setAttribute('aria-label', nome);
  b.dataset.estado = estado;
  if (estado === 'ok') b.setAttribute('aria-disabled', 'true');
  else b.removeAttribute('aria-disabled');
  b.innerHTML = conteudo;
}

export { serie, figuras, sorteio, misturar, svg, figura, glifo, rosa, botao, posicao, tabuleiro, casa };

export const animar = () => !matchMedia('(prefers-reduced-motion: reduce)').matches;

// Reação curta e local. Nenhuma partícula intercepta o toque ou depende de um timer global.
export function faiscas(b,cor='#ffe190',n=8) {
  if(!b || !animar() || !b.animate) return;
  const caixa=b.closest('.j-partida'), r=b.getBoundingClientRect(), p=caixa.getBoundingClientRect();
  const grupo=document.createElement('span');
  grupo.className='j-faiscas';
  grupo.setAttribute('aria-hidden','true');
  grupo.style.left=(r.left+r.width/2-p.left)+'px';
  grupo.style.top=(r.top+r.height/2-p.top)+'px';
  caixa.append(grupo);
  for(let i=0;i<n;i++) {
    const x=document.createElement('i'), a=i*2*Math.PI/n;
    x.style.background=i%3?cor:'#fff7d4';
    const t=18+Math.random()*Math.min(r.width*.8,54);
    grupo.append(x);
    x.animate([
      {transform:'scale(.25)',opacity:0},
      {opacity:1,offset:.2},
      {transform:`translate(${Math.sin(a)*t}px,${Math.cos(a)*t+10}px) rotate(120deg) scale(.36)`,opacity:0}
    ],{duration:620,easing:'ease-out'}).onfinish=()=>grupo.remove();
  }
}

// Percorre pelo dedo as mesmas casas ativáveis com toque ou teclado, inclusive em gestos rápidos.
export function percorrer(grade, entrar) {
  let dedo, anterior, x, y;
  function visitar(px,py) {
    const b=document.elementFromPoint(px,py)?.closest('[data-casa]');
    if(!b || !grade.contains(b) || anterior===b || b.disabled) return;
    anterior=b;
    entrar(b);
  }
  grade.onpointerdown=e=>{
    if(!e.isPrimary || e.button!==0 || !e.target.closest('[data-casa]')) return;
    dedo=e.pointerId;
    anterior=null;
    x=e.clientX; y=e.clientY;
    grade.setPointerCapture(dedo);
    visitar(x,y);
  };
  grade.onpointermove=e=>{
    if(e.pointerId!==dedo) return;
    const dx=e.clientX-x,dy=e.clientY-y;
    const n=Math.min(80,Math.ceil(Math.hypot(dx,dy)/10));
    for(let i=1;i<=n;i++) visitar(x+dx*i/n,y+dy*i/n);
    x=e.clientX; y=e.clientY;
  };
  grade.onlostpointercapture=()=>{dedo=undefined;};
}
