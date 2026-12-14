// Fotos da V3 (assets-source/fotos-v3): limpa inscrições erradas e completa, com a textura da
// própria foto, o que foi coberto ou ficou fora do quadro. Só isso; flores não são alteradas.
import sharp from 'sharp'

const DIR = 'assets-source/fotos-v3'
export const rawOf = async (b) => { const { data, info } = await sharp(b).removeAlpha().raw().toBuffer({ resolveWithObject: true }); return { d: Float32Array.from(data), w: info.width, h: info.height } }
export const pngOf = ({ d, w, h }, ch = 3) => sharp(Buffer.from(Uint8ClampedArray.from(d)), { raw: { width: w, height: h, channels: ch } }).png().toBuffer()
export const maskOf = async (w, h, svg, blur = 0) => {
  const s = sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><rect width="100%" height="100%" fill="#000"/><g fill="#fff">${svg}</g></svg>`))
  return (blur ? s.blur(blur) : s).toColourspace('b-w').raw().toBuffer()
}

/** Apaga letras miúdas: dentro da área, o que destoa do papel ao redor recebe a difusão dos vizinhos */
async function erase(img, poly, thr = 9) {
  const { d, w, h } = img, m = await maskOf(w, h, `<polygon points="${poly}"/>`), idx = []
  const blur = (await rawOf(await sharp(await pngOf(img)).median(25).blur(5).png().toBuffer())).d
  const hit = new Uint8Array(w * h)
  for (let i = 0; i < w * h; i++) if (m[i] > 128) { const L = (a) => a[i * 3] * 0.3 + a[i * 3 + 1] * 0.59 + a[i * 3 + 2] * 0.11; if (L(blur) - L(d) > thr) hit[i] = 1 }
  for (let i = 0; i < w * h; i++) if (m[i] > 128) { let n = 0; for (let y = -4; y <= 4 && !n; y++) for (let x = -4; x <= 4; x++) if (hit[i + y * w + x]) { n = 1; break } if (n) idx.push(i) }
  for (const i of idx) for (let c = 0; c < 3; c++) d[i * 3 + c] = blur[i * 3 + c]
  for (let it = 0; it < 400; it++) for (const i of idx) for (let c = 0; c < 3; c++) d[i * 3 + c] = (d[(i - 1) * 3 + c] + d[(i + 1) * 3 + c] + d[(i - w) * 3 + c] + d[(i + w) * 3 + c]) / 4
  return img
}

/** Arco que fecha a alça acima do quadro da foto; também é o contorno do recorte */
export const ALCA = (T) => `M286 ${T + 3}C268 ${T - 120} 350 ${T - 190} 430 ${T - 186}C505 ${T - 180} 522 ${T - 80} 552 ${T + 3}L474 ${T + 3}C456 ${T - 60} 440 ${T - 128} 404 ${T - 134}C350 ${T - 140} 314 ${T - 80} 323 ${T + 3}Z`

export const BASE = {
  async 'flower-glass'() { return pngOf(await erase(await rawOf(`${DIR}/flower-glass.webp`), '390,1108 548,1046 556,1068 398,1134')) },
  async 'hand-tied'() {
    const i = await rawOf(`${DIR}/hand-tied.webp`)
    await erase(i, '666,952 702,836 736,840 702,962', 4); await erase(i, '842,826 868,826 874,950 846,950', 4)
    return pngOf(i)
  },
  /** O dedo que cobre a borda de baixo da caixa dá lugar ao papel logo acima */
  async 'dear-bag-sem-macarons'() {
    const i = await rawOf(`${DIR}/dear-bag-sem-macarons.webp`), { d, w, h } = i, o = Float32Array.from(d)
    const m = await maskOf(w, h, '<polygon points="464,908 560,906 668,924 690,960 720,1000 720,1060 498,1060"/>', 6)
    for (let y = 900; y < 1070; y++) for (let x = 440; x < 840; x++) { const t = m[y * w + x] / 255; if (t) for (let c = 0; c < 3; c++) o[(y * w + x) * 3 + c] = d[(y * w + x) * 3 + c] * (1 - t) + (d[((y - 112) * w + x + Math.round(26 - Math.max(0, x - 500) * 0.3)) * 3 + c] - 5) * t }
    return pngOf({ d: o, w, h })
  },
  /** A foto corta a base e a alça: a base continua no tom da última linha e a alça se fecha em arco */
  async 'dear-bag-com-macarons'() {
    const { d, w, h } = await rawOf(`${DIR}/dear-bag-com-macarons.webp`), T = 200, B = 110, H = h + T + B, o = new Float32Array(w * H * 3).fill(60)
    o.set(d, T * w * 3)
    const row = (x, c) => { let s = 0; for (let y = h - 14; y < h - 2; y++) for (let k = -30; k <= 30; k++) s += d[(y * w + Math.min(w - 1, Math.max(0, x + k))) * 3 + c]; return s / 732 }
    for (let x = 0; x < w; x++) for (let c = 0; c < 3; c++) {
      const a = 850, b = 1092, v = x > a && x < b ? row(a, c) * (1 - (x - a) / (b - a)) + row(b, c) * ((x - a) / (b - a)) : row(Math.min(1140, Math.max(236, x)), c)
      for (let y = 0; y < B; y++) o[((T + h + y) * w + x) * 3 + c] = v - y * 0.12 + ((x * 31 + y * 17 + x * y) % 7 - 3) * 0.7
    }
    const tone = (a, b) => `rgb(${[0, 1, 2].map((c) => { let t = 0; for (let x = a; x < b; x++) t += d[(3 * w + x) * 3 + c]; return Math.round(t / (b - a)) })})`
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${H}"><defs><linearGradient id="g"><stop offset=".1" stop-color="${tone(292, 318)}"/><stop offset=".5" stop-color="#e9dfce"/><stop offset=".9" stop-color="${tone(490, 535)}"/></linearGradient></defs><path d="${ALCA(T)}" fill="url(#g)"/></svg>`
    return sharp(await pngOf({ d: o, w, h: H })).composite([{ input: Buffer.from(svg) }]).png().toBuffer()
  },
}
export async function v3(name) { return BASE[name] ? BASE[name]() : sharp(`${DIR}/${name}.webp`).png().toBuffer() }

/** Hand Tied: o fundo é verde liso, então a transparência sai da própria cor */
export async function keyed(buf) {
  const { d, w, h } = await rawOf(buf), N = w * h, bg = [0, 1, 2].map((c) => { let s = 0; for (let y = 4; y < 60; y++) for (let x = 4; x < 60; x++) s += d[(y * w + x) * 3 + c]; return s / 3136 })
  const dist = new Float32Array(N); for (let i = 0; i < N; i++) dist[i] = Math.hypot(d[i * 3] - bg[0], d[i * 3 + 1] - bg[1], d[i * 3 + 2] - bg[2])
  const out = new Uint8Array(N), st = []
  for (let x = 0; x < w; x++) st.push(x, (h - 1) * w + x); for (let y = 0; y < h; y++) st.push(y * w, y * w + w - 1)
  while (st.length) { const i = st.pop(); if (out[i] || dist[i] > 26) continue; out[i] = 1; const x = i % w; if (x) st.push(i - 1); if (x < w - 1) st.push(i + 1); if (i >= w) st.push(i - w); if (i < N - w) st.push(i + w) }
  const a = new Float32Array(N), near = (i, r) => { const x = i % w, y = (i / w) | 0; for (let j = -r; j <= r; j++) for (let k = -r; k <= r; k++) { const X = x + k, Y = y + j; if (X >= 0 && Y >= 0 && X < w && Y < h && out[Y * w + X]) return true } return false }
  for (let i = 0; i < N; i++) a[i] = out[i] ? 0 : near(i, 2) ? Math.min(1, Math.max(0, (dist[i] - 20) / 70)) : 1
  return decontam(d, a, w, h)
}

/** Na borda semitransparente, a cor vem do interior do objeto: sem halo do fundo antigo */
export async function decontam(d, a, w, h, solid = 0.97) {
  const N = w * h, o = new Uint8ClampedArray(N * 4), c3 = Float32Array.from(d), ok = new Uint8Array(N); let front = []
  for (let i = 0; i < N; i++) if (a[i] >= solid) ok[i] = 1
  for (let it = 0; it < 14; it++) {
    front = []
    for (let i = w + 1; i < N - w - 1; i++) if (!ok[i] && a[i] > 0.004) {
      let n = 0, r = 0, g = 0, b = 0
      for (const j of [i - 1, i + 1, i - w, i + w, i - w - 1, i - w + 1, i + w - 1, i + w + 1]) if (ok[j]) { n++; r += c3[j * 3]; g += c3[j * 3 + 1]; b += c3[j * 3 + 2] }
      if (n) front.push([i, r / n, g / n, b / n])
    }
    if (!front.length) break
    for (const [i, r, g, b] of front) { const t = a[i] * a[i]; c3[i * 3] = d[i * 3] * t + r * (1 - t); c3[i * 3 + 1] = d[i * 3 + 1] * t + g * (1 - t); c3[i * 3 + 2] = d[i * 3 + 2] * t + b * (1 - t); ok[i] = 1 }
  }
  for (let i = 0; i < N; i++) { o[i * 4] = c3[i * 3]; o[i * 4 + 1] = c3[i * 3 + 1]; o[i * 4 + 2] = c3[i * 3 + 2]; o[i * 4 + 3] = a[i] * 255 }
  return sharp(Buffer.from(o), { raw: { width: w, height: h, channels: 4 } }).png().toBuffer()
}
