// Som da conversa, fora da linha que desenha a tela: o jogo pode estar ocupado que a voz não engasga.
// "ouve": microfone -> 8 mil amostras por segundo. "fala": junta as vozes que chegam, sem sobrepor e sem estourar.
class Ouve extends AudioWorkletProcessor {
  constructor() { super(); this.pos = 0; this.ant = 0; this.b = new Float32Array(800); this.n = 0; }
  process(ent) {
    const e = ent[0] && ent[0][0]; if (!e) return true; const r = sampleRate / 8000;
    while (this.pos < e.length) { const k = Math.floor(this.pos), f = this.pos - k, a = k ? e[k - 1] : this.ant; this.b[this.n++] = a + (e[k] - a) * f; this.pos += r; if (this.n === 800) { this.port.postMessage(this.b.slice()); this.n = 0; } }
    this.pos -= e.length; this.ant = e[e.length - 1]; return true;
  }
}
class Fala extends AudioWorkletProcessor {
  constructor() {
    super(); this.v = new Map(); this.g = 1;
    this.port.onmessage = ({ data: d }) => { let v = this.v.get(d.id); if (!v) this.v.set(d.id, v = { q: [], tam: 0, pos: 0, toca: false, espera: 0, ult: 0, dc: 0, salto: true }); v.q.push(d.a); v.tam += d.a.length; };
  }
  pega(v, k) { for (const a of v.q) { if (k < a.length) return a[k]; k -= a.length; } return 0; }
  solta(v, n) { v.pos = Math.max(0, v.pos); while (v.q.length && n > 0) { const a = v.q[0]; if (n >= a.length) { n -= a.length; v.tam -= a.length; v.q.shift(); } else { v.q[0] = a.subarray(n); v.tam -= n; n = 0; } } }
  process(_, sai) {
    const o = sai[0][0], N = o.length, passo = 8000 / sampleRate; o.fill(0);
    for (const [id, v] of this.v) {
      // espera juntar 0,2 s antes de tocar; se a fala for mais curta que isso, toca assim mesmo
      if (!v.toca) { v.espera = v.tam ? v.espera + N : 0; if (v.tam >= 1600 || v.espera > sampleRate * .3) { v.toca = true; v.pos = 0; v.salto = true; v.espera = 0; } }
      // a internet segurou e soltou tudo de uma vez: pula o que ficou velho em vez de tocar por cima
      if (v.toca && v.tam > 6400) { this.solta(v, v.tam - 2000); v.pos = 0; v.salto = true; }
      let mexe = false;
      for (let i = 0; i < N; i++) {
        let x = 0;
        if (v.toca) { const k = Math.floor(v.pos); if (k + 1 >= v.tam) { v.toca = false; v.q = []; v.tam = 0; v.pos = 0; v.salto = true; } else { const a = this.pega(v, k); x = a + (this.pega(v, k + 1) - a) * (v.pos - k); v.pos += passo; } }
        // emenda sem estalo: a diferença do salto some aos poucos
        if (v.salto) { v.dc = v.ult - x; v.salto = false; } v.dc *= .992; v.ult = x + v.dc; o[i] += v.ult; if (v.toca || Math.abs(v.dc) > 1e-4) mexe = true;
      }
      const u = Math.floor(v.pos); if (u > 0) { this.solta(v, u); v.pos -= u; }
      if (!mexe && !v.tam && Math.abs(v.ult) < 1e-4 && this.v.size > 8) this.v.delete(id);
    }
    // limite de volume: várias vozes juntas baixam de leve em vez de distorcer
    for (let i = 0; i < N; i++) { const p = Math.abs(o[i]) * this.g; if (p > .9) this.g = .9 / Math.abs(o[i]); else this.g = Math.min(1, this.g + .00002); o[i] *= this.g; }
    for (let c = 1; c < sai[0].length; c++) sai[0][c].set(o);
    return true;
  }
}
registerProcessor('ouve', Ouve); registerProcessor('fala', Fala);
