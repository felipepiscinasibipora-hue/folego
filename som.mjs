// Vento gerado no próprio aparelho. Voz: as frases do app já vêm gravadas e ficam guardadas para tocar sem internet.
// A voz do celular é só a reserva enquanto o áudio não chegou. Nada do que a pessoa escreveu é falado.
import { ARQUIVO, TAMANHO, ONDE } from './vozes.mjs';
let pedido = 0, ctx, baixa, ganho, corpo, chiado, filtro, agudo;
export const som = { ligado: false,
  async ligar() { const n = ++pedido; try { ctx ??= montar(); await ctx.resume(); if (n !== pedido) return this.ligado; /* calaram enquanto o som acordava */ this.ligado = true; ganho.gain.setTargetAtTime(.9, ctx.currentTime, .8); } catch { this.ligado = false; } return this.ligado; },
  /** Cala o vento sem mudar a escolha da pessoa. */
  pausar() { pedido++; if (ctx && this.ligado) this.desligar(); },
  desligar() { pedido++; this.ligado = false; if (ctx) { ganho.gain.setTargetAtTime(0, ctx.currentTime, .15); dormir(); } },
  /** Cada luz tocada soa como um sininho; quanto mais alta a folha, mais agudo. */
  nota(v) { if (!ctx || !this.ligado) return; const t = ctx.currentTime, f = [392, 440, 523.25, 587.33, 659.25, 783.99][Math.round(v * 5)]; for (const [m, g] of [[1, .055], [2.01, .016]]) { const o = ctx.createOscillator(), a = ctx.createGain(); o.frequency.value = f * m; a.gain.setValueAtTime(0, t); a.gain.linearRampToValueAtTime(g, t + .02); a.gain.exponentialRampToValueAtTime(.0004, t + 1.5); o.connect(a).connect(ctx.destination); o.start(t); o.stop(t + 1.6); } },
  soprar(v) { if (!ctx || !this.ligado) return; const t = ctx.currentTime, o = 1 + .16 * Math.sin(t * 1.3) * Math.sin(t * .53); corpo.gain.setTargetAtTime((.05 + v * .5) * o, t, .5); filtro.frequency.setTargetAtTime(170 + v * 620 * o, t, .6); chiado.gain.setTargetAtTime(v * v * .13 * o, t, .35); agudo.frequency.setTargetAtTime(2600 + v * 1900, t, .5); } };
function montar() {
  const c = new (window.AudioContext ?? window.webkitAudioContext)(), n = c.sampleRate * 5, b = c.createBuffer(2, n, c.sampleRate);
  for (let k = 0; k < 2; k++) { const d = b.getChannelData(k); let a = 0, m = 0; for (let i = 0; i < n; i++) { const w = Math.random() * 2 - 1; a = .985 * a + .12 * w; m = .7 * m + .3 * w; d[i] = a * .8 + m * .35; } for (let i = 0; i < 4000; i++) { const f = i / 4000; d[i] = d[i] * f + d[n - 4000 + i] * (1 - f); } }
  const f = c.createBufferSource(); f.buffer = b; f.loop = true; f.loopEnd = (n - 4000) / c.sampleRate; ganho = c.createGain(); ganho.gain.value = 0; corpo = c.createGain(); chiado = c.createGain(); chiado.gain.value = 0; filtro = c.createBiquadFilter(); filtro.type = 'lowpass'; filtro.frequency.value = 220; filtro.Q.value = .8; agudo = c.createBiquadFilter(); agudo.type = 'bandpass'; agudo.frequency.value = 3000; agudo.Q.value = .6;
  f.connect(filtro).connect(corpo).connect(ganho); f.connect(agudo).connect(chiado).connect(ganho); ganho.connect(baixa = c.createGain()).connect(c.destination); f.start(); return c;
}
/** Sem vento e sem voz, o som descansa e poupa bateria. */
const dormir = () => { if (ctx) setTimeout(() => { if (!som.ligado && !voz.ocupada && ctx.state === 'running') { ctx.suspend(); sessao('auto'); } }, 900); };
const chave = t => t.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim(), espera = ms => new Promise(r => setTimeout(r, ms)), prontas = new Map(), RITMO = ['puxe o ar', 'solte devagar'];
let banco, chegou = false, paciencia = 2500, fonte, vez = 0, pendente = null, naHora = false, destravada = false;
/** As gravações vêm num arquivo só. Ficam num lugar próprio: atualizar o app não obriga a baixar de novo. */
function gravacoes() {
  return banco ??= (async () => {
    const veio = b => { chegou = true; paciencia = 2500; return b; }; let c = null;
    try { c = await caches.open('folego-voz'); const g = await (await c.match(ARQUIVO))?.arrayBuffer(); if (g?.byteLength === TAMANHO) return veio(g); } catch { /* sem lugar para guardar */ }
    const r = await fetch(ARQUIVO), b = r.ok ? await r.arrayBuffer() : null; if (b?.byteLength !== TAMANHO) throw new Error('voz incompleta');
    if (c) c.put(ARQUIVO, new Response(b.slice(0))).then(() => c.keys()).then(l => Promise.all(l.slice(0, -2).map(q => c.delete(q)))).catch(() => { }); // a anterior fica: uma aba antiga ainda pode usar
    return veio(b);
  })().catch(x => { banco = null; throw x; });
}
async function trecho(k) {
  if (prontas.has(k)) return prontas.get(k);
  const [de, n] = ONDE[k], a = await ctx.decodeAudioData((await gravacoes()).slice(de, de + n)); prontas.set(k, a); if (prontas.size > 12) prontas.delete(prontas.keys().next().value); return a;
}
const abaixar = sim => ctx && baixa.gain.setTargetAtTime(sim ? .4 : 1, ctx.currentTime, sim ? .12 : .5);
const sessao = x => { try { if (navigator.audioSession) navigator.audioSession.type = x; } catch { /* só no iPhone */ } };
const fala = t => new SpeechSynthesisUtterance(t);
export const voz = { ligada: false, ocupada: false,
  /** Só voz instalada no aparelho: as vozes de internet mandariam o texto para fora. */
  daqui: () => 'speechSynthesis' in window ? speechSynthesis.getVoices().filter(x => /^pt/i.test(x.lang) && x.localService).sort((a, b) => /BR/i.test(b.lang) - /BR/i.test(a.lang))[0] : null,
  existe() { return !!(window.AudioContext ?? window.webkitAudioContext) || !!this.daqui(); },
  /** A pessoa tocou em Som agora: no iPhone, isso vale mais que a chave de silencioso, até ela sair do app. */
  pedida() { naHora = true; this.acordar(); },
  esquecer() { naHora = false; sessao('auto'); },
  /** O navegador só libera som durante um toque. A frase que ficou esperando é dita então. */
  acordar() {
    if (!this.ligada) return; if (!destravada && !chegou && 'speechSynthesis' in window) { destravada = true; const u = fala(' '); u.volume = 0; speechSynthesis.speak(u); }
    try { ctx ??= montar(); if (ctx.state !== 'running') ctx.resume().then(() => this.atrasada()).catch(() => { }); } catch { /* sem som */ }
  },
  /** Diz a frase que esperou. As da respiração perdem a hora em pouco tempo. */
  atrasada() { const p = pendente; pendente = null; if (p && this.ligada && (performance.now() - p.em < 1200 || !RITMO.includes(chave(p.l[0])))) this.falar(...p.l); else dormir(); },
  /** Deixa as gravações prontas para quando não houver internet. */
  guardar() { gravacoes().then(() => { if (!this.ligada) banco = null; }).catch(() => { }); },
  /** Diz uma frase e, em seguida, as outras. Com o app escondido, fica quieta. */
  async falar(t, ...segue) {
    this.calar(); if (!this.ligada || !t || document.hidden) return; const n = vez, k = chave(t); this.ocupada = true;
    if (ONDE[k]) try {
      ctx ??= montar(); if (naHora) sessao('playback');
      if (ctx.state !== 'running') { const r = ctx.resume(); await Promise.race([r, espera(400)]); if (n !== vez) return; if (ctx.state !== 'running') { this.ocupada = false; pendente = { l: [t, ...segue], em: performance.now() }; r.then(() => this.atrasada()).catch(() => { }); return; } }
      const a = await (this.daqui() ? Promise.race([trecho(k), espera(paciencia)]) : trecho(k)); if (!a) paciencia = 120; if (n !== vez) return;
      if (a) { const f = ctx.createBufferSource(), g = ctx.createGain(); f.buffer = a;
        // A gravação começa no primeiro fonema. Suavize só a borda de reprodução.
        g.gain.setValueAtTime(0, ctx.currentTime);
        g.gain.linearRampToValueAtTime(1, ctx.currentTime + .002);
        f.connect(g).connect(ctx.destination); f.onended = () => { if (fonte?.f !== f) return; fonte = null; if (segue.length) return this.falar(...segue); this.ocupada = false; abaixar(false); dormir(); }; fonte = { f, g }; this.disse = k; abaixar(true); f.start(); return; }
    } catch { if (n !== vez) return; }
    this.ocupada = false; dormir(); const v = this.daqui();
    // Se uma frase não tiver voz disponível, preserve a próxima gravação da sequência.
    if (!v) return segue.length ? this.falar(...segue) : undefined;
    const u = fala([t, ...segue].join(' ').replace(/[“”]/g, '')); u.lang = v.lang; u.voice = v; u.rate = .92; speechSynthesis.speak(u);
  },
  calar() {
    vez++; pendente = null; this.ocupada = false; if (fonte) { const { f, g } = fonte; fonte = null; g.gain.setTargetAtTime(0, ctx.currentTime, .03); f.stop(ctx.currentTime + .15); abaixar(false); }
    dormir(); if (!this.ligada) this.esquecer(); if ('speechSynthesis' in window) speechSynthesis.cancel();
  } };
if ('speechSynthesis' in window) speechSynthesis.getVoices();
for (const x of ['pointerup', 'keydown']) addEventListener(x, () => voz.acordar(), { capture: true, passive: true });
export const tremer = ms => { try { navigator.vibrate?.(ms); } catch { /* sem vibração */ } };
