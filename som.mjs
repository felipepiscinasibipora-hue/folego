// Vento gerado no próprio aparelho. Nada é baixado. Voz: a do celular, só para textos do app, nunca para o que a pessoa escreveu.
let ctx, ganho, corpo, chiado, filtro, agudo;
export const som = { ligado: false,
  async ligar() { try { ctx ??= montar(); await ctx.resume(); this.ligado = true; ganho.gain.setTargetAtTime(.9, ctx.currentTime, .8); } catch { this.ligado = false; } return this.ligado; },
  /** Cala o vento sem mudar a escolha da pessoa. */
  pausar() { if (ctx && this.ligado) this.desligar(); },
  desligar() { this.ligado = false; if (ctx) { ganho.gain.setTargetAtTime(0, ctx.currentTime, .15); setTimeout(() => { if (!this.ligado) ctx.suspend(); }, 900); } },
  /** Cada luz tocada soa como um sininho; quanto mais alta a folha, mais agudo. */
  nota(v) { if (!ctx || !this.ligado) return; const t = ctx.currentTime, f = [392, 440, 523.25, 587.33, 659.25, 783.99][Math.round(v * 5)]; for (const [m, g] of [[1, .055], [2.01, .016]]) { const o = ctx.createOscillator(), a = ctx.createGain(); o.frequency.value = f * m; a.gain.setValueAtTime(0, t); a.gain.linearRampToValueAtTime(g, t + .02); a.gain.exponentialRampToValueAtTime(.0004, t + 1.5); o.connect(a).connect(ctx.destination); o.start(t); o.stop(t + 1.6); } },
  soprar(v) { if (!ctx || !this.ligado) return; const t = ctx.currentTime, o = 1 + .16 * Math.sin(t * 1.3) * Math.sin(t * .53); corpo.gain.setTargetAtTime((.05 + v * .5) * o, t, .5); filtro.frequency.setTargetAtTime(170 + v * 620 * o, t, .6); chiado.gain.setTargetAtTime(v * v * .13 * o, t, .35); agudo.frequency.setTargetAtTime(2600 + v * 1900, t, .5); } };
function montar() {
  const c = new (window.AudioContext ?? window.webkitAudioContext)(), n = c.sampleRate * 5, b = c.createBuffer(2, n, c.sampleRate);
  for (let k = 0; k < 2; k++) { const d = b.getChannelData(k); let a = 0, m = 0; for (let i = 0; i < n; i++) { const w = Math.random() * 2 - 1; a = .985 * a + .12 * w; m = .7 * m + .3 * w; d[i] = a * .8 + m * .35; } for (let i = 0; i < 4000; i++) { const f = i / 4000; d[i] = d[i] * f + d[n - 4000 + i] * (1 - f); } }
  const f = c.createBufferSource(); f.buffer = b; f.loop = true; f.loopEnd = (n - 4000) / c.sampleRate; ganho = c.createGain(); ganho.gain.value = 0; corpo = c.createGain(); chiado = c.createGain(); chiado.gain.value = 0; filtro = c.createBiquadFilter(); filtro.type = 'lowpass'; filtro.frequency.value = 220; filtro.Q.value = .8; agudo = c.createBiquadFilter(); agudo.type = 'bandpass'; agudo.frequency.value = 3000; agudo.Q.value = .6;
  f.connect(filtro).connect(corpo).connect(ganho); f.connect(agudo).connect(chiado).connect(ganho); ganho.connect(c.destination); f.start(); return c;
}
export const voz = { ligada: false,
  /** Só voz instalada no aparelho: as vozes de internet mandariam o texto para fora. */
  daqui: () => 'speechSynthesis' in window ? speechSynthesis.getVoices().filter(x => /^pt/i.test(x.lang) && x.localService).sort((a, b) => /BR/i.test(b.lang) - /BR/i.test(a.lang))[0] : null,
  existe() { return !!this.daqui(); },
  falar(t) { const v = this.ligada && this.daqui(); if (!v) return; speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t.replace(/[“”]/g, '')); u.lang = v.lang; u.voice = v; u.rate = .92; speechSynthesis.speak(u); },
  calar() { if ('speechSynthesis' in window) speechSynthesis.cancel(); } };
if ('speechSynthesis' in window) speechSynthesis.getVoices();
export const tremer = ms => { try { navigator.vibrate?.(ms); } catch { /* sem vibração */ } };
