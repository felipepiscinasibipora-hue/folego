// Desenhos das paradas e da mochila. Um traço só, uma mancha de cor: a mesma mão em tudo.
const D = {
  rajada: '<path class="m" d="M30 9c8-3 13 0 14 1-1 5-5 9-13 8-3-1-3-7-1-9z"/><path d="M4 35c9 0 11-20 21-20s10 20 19 20M31 18l9-6"/>',
  respirar: '<circle class="m" cx="24" cy="24" r="8"/><circle cx="24" cy="24" r="14"/><circle cx="24" cy="24" r="20" stroke-dasharray="3 6"/>',
  andar: '<ellipse class="m" cx="16" cy="32" rx="5" ry="8" transform="rotate(12 16 32)"/><ellipse class="m" cx="31" cy="17" rx="5" ry="8" transform="rotate(12 31 17)"/><path d="M12.500 42.500a4 3 12 0 0 5 1M27.500 27.500a4 3 12 0 0 5 1"/>',
  galhos: '<circle class="m" cx="12" cy="9" r="5"/><circle class="m" cx="39" cy="13" r="5"/><path d="M24 45V26M24 32C14 30 12 24 12 14M24 26c10-1 15-4 15-8"/>',
  lugar: '<path class="m" d="M8 7h17v34H8z"/><path d="M25 7H8v34h17M20 24h22M34 15l9 9-9 9"/>',
  frase: '<path class="m" d="M7 9h34v23H22l-9 9v-9H7z"/><path d="M7 9h34v23H22l-9 9v-9H7zM14 17h20M14 24h12"/>',
  emocao: '<path class="m" d="M24 5c8 12 14 18 14 26a14 14 0 0 1-28 0C10 23 16 17 24 5z"/><path d="M24 5c8 12 14 18 14 26a14 14 0 0 1-28 0C10 23 16 17 24 5zM17 32a7 7 0 0 0 7 7"/>',
  pensamento: '<path class="m" d="M15 31a8 8 0 0 1-1-16 11 11 0 0 1 21-1 8.500 8.500 0 0 1 0 17z"/><path d="M15 31a8 8 0 0 1-1-16 11 11 0 0 1 21-1 8.500 8.500 0 0 1 0 17z"/><circle cx="16" cy="38" r="2.500"/><circle cx="10" cy="43.500" r="1"/>',
  mapa: '<circle class="m" cx="23" cy="25" r="6"/><circle cx="23.500" cy="25" r="12"/><circle cx="24" cy="24" r="19"/><path d="M24 5v6"/>',
  travessia: '<circle class="m" cx="34" cy="13" r="7"/><path d="M3 40 18 17l9 14 6-8 12 17z"/>',
  saidas: '<path class="m" d="M10 9h23l7 6-7 6H10z"/><path d="M24 45V21M24 9V4M10 9h23l7 6-7 6H10zM37 26H16l-6 5 6 5h21z"/>',
  dia: '<path class="m" d="M11 35a13 13 0 0 1 26 0z"/><path d="M4 35h40M24 8v7M9 16l5 5M39 16l-5 5M12 42h24"/>',
  motivos: '<path class="m" d="M24 42C10 33 5 26 5 18a9.500 9.500 0 0 1 19-3 9.500 9.500 0 0 1 19 3c0 8-5 15-19 24z"/><path d="M24 42C10 33 5 26 5 18a9.500 9.500 0 0 1 19-3 9.500 9.500 0 0 1 19 3c0 8-5 15-19 24z"/>',
  pessoa: '<circle class="m" cx="17" cy="15" r="7"/><circle cx="17" cy="15" r="7"/><circle cx="34" cy="19" r="5"/><path d="M4 41c0-9 5-14 13-14s13 5 13 14M34 29c6 0 10 4 10 11"/>',
  ubs: '<path class="m" d="M8 21 24 7l16 14v21H8z"/><path d="M4 24 24 7l20 17M9 20v22h30V20M24 24v12M18 30h12"/>',
  cuidado: '<path class="m" d="M24 5 40 11v12c0 10-7 16-16 20C15 39 8 33 8 23V11z"/><path d="M24 5 40 11v12c0 10-7 16-16 20C15 39 8 33 8 23V11zM16 24l6 6 11-12"/>',
  alarmes: '<path class="m" d="M10 35c4-5 3-9 3-14a11 11 0 0 1 22 0c0 5-1 9 3 14z"/><path d="M10 35c4-5 3-9 3-14a11 11 0 0 1 22 0c0 5-1 9 3 14zM19 41a5 5 0 0 0 10 0M24 6v4"/>',
  casa: '<path class="m" d="M10 22 24 9l14 13v20H10z"/><path d="M4 26 24 8l20 18M10 22v20h28V22M20 42V30h8v12"/>',
  marcar: '<path class="m" d="M10 38 13 27 34 6l8 8-21 21z"/><path d="M10 38 13 27 34 6l8 8-21 21zM29 11l8 8M6 44h36"/>',
  plano: '<path class="m" d="M7 11l11-4v30L7 41zM30 11l11-4v30l-11 4z"/><path d="M7 11l11-4 12 4 11-4v30l-11 4-12-4-11 4zM18 7v30M30 11v30"/>',
};
export const icone = k => `<svg class="ic" viewBox="0 0 48 48" aria-hidden="true">${D[k] ?? D.rajada}</svg>`;
