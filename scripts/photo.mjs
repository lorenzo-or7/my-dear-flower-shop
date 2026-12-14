// Tratamento das fotos. Ampliar não cria detalhe: o objetivo é só não perder o que existe.
import sharp from 'sharp'

const rawOf = async (b) => { const { data, info } = await sharp(b).removeAlpha().raw().toBuffer({ resolveWithObject: true }); return { data: Float32Array.from(data), w: info.width, h: info.height } }
const png = (d, w, h) => sharp(Buffer.from(Uint8ClampedArray.from(d)), { raw: { width: w, height: h, channels: 3 } }).png().toBuffer()

/** Números em círculo que o PDF colocou por cima das fotos dos conjuntos: [cx, cy, rx, ry] */
const BADGES = { 'conjunto-01': [283, 57, 37, 46], 'conjunto-02': [303, 57, 37, 46], 'conjunto-03': [262, 55, 37, 46], 'conjunto-04': [60, 55, 37, 46] }

async function unbadge(buf, [cx, cy, rx, ry]) {
  const { data, w, h } = await rawOf(buf)
  const inside = (x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1
  const px = []
  for (let y = Math.max(1, cy - ry); y < cy + ry; y++) for (let x = Math.max(1, cx - rx); x < Math.min(w - 1, cx + rx); x++) if (inside(x, y)) px.push(y * w + x)
  // ponto de partida: interpolação horizontal entre as bordas; depois difusão
  for (const i of px) {
    const y = (i / w) | 0, x = i % w, s = rx * Math.sqrt(Math.max(0, 1 - ((y - cy) / ry) ** 2))
    const a = Math.max(0, Math.floor(cx - s) - 1), b = Math.min(w - 1, Math.ceil(cx + s) + 1), t = (x - a) / (b - a)
    for (let c = 0; c < 3; c++) data[i * 3 + c] = data[(y * w + a) * 3 + c] * (1 - t) + data[(y * w + b) * 3 + c] * t
  }
  for (let it = 0; it < 260; it++) for (const i of px) for (let c = 0; c < 3; c++)
    data[i * 3 + c] = (data[(i - 1) * 3 + c] + data[(i + 1) * 3 + c] + 1.6 * (data[(i - w) * 3 + c] + data[(i + w) * 3 + c])) / 5.2
  px.forEach((i, n) => { const g = (((n * 7919) % 13) - 6) * 0.35; for (let c = 0; c < 3; c++) data[i * 3 + c] += g })
  return png(data, w, h)
}

/** 2× com retroprojeção: a ampliação, reduzida de volta, precisa reproduzir a foto original */
export async function small(path) {
  const name = path.split('/').pop().replace('.webp', '')
  let src = await sharp(path).removeAlpha().png().toBuffer()
  if (BADGES[name]) src = await unbadge(src, BADGES[name])
  const o = await rawOf(src), W = o.w * 2, H = o.h * 2
  let up = (await rawOf(await sharp(src).resize(W, H, { kernel: 'lanczos3' }).png().toBuffer())).data
  for (let it = 0; it < 3; it++) {
    const down = (await rawOf(await sharp(await png(up, W, H)).resize(o.w, o.h, { kernel: 'cubic' }).png().toBuffer())).data
    const err = down.map((v, i) => 128 + (o.data[i] - v))
    const e = (await rawOf(await sharp(await png(err, o.w, o.h)).resize(W, H, { kernel: 'cubic' }).png().toBuffer())).data
    up = up.map((v, i) => v + (e[i] - 128) * 0.8)
  }
  return sharp(await png(up, W, H)).sharpen({ sigma: 1.1, m1: 0.2, m2: 0.9, x1: 3 }).png().toBuffer()
}

/** Hero de ponta a ponta: a foto real à esquerda; a porta verde-oliva continua para a direita, em tons da própria foto */
export async function heroWide(src, cut) {
  const top = 190, H = 1650, W = 3000, A = 1285, B = 1425
  const { data, w } = await rawOf(await sharp(src).extract({ left: 0, top, width: 1536, height: H }).png().toBuffer())
  const mk = await sharp(cut).extract({ left: 0, top, width: 1536, height: H }).extractChannel('alpha').raw().toBuffer()
  const col = Array.from({ length: H }, (_, y) => {
    const s = [0, 0, 0]; let n = 0
    for (let x = A; x < B; x++) if (mk[y * w + x] < 4) { n++; for (let c = 0; c < 3; c++) s[c] += data[(y * w + x) * 3 + c] }
    return n > 128 ? s.map((v) => v / n) : null
  })
  for (let y = 0; y < H; y++) if (!col[y]) { let a = y, b = y; while (a > 0 && !col[a]) a--; while (b < H - 1 && !col[b]) b++; const p = col[a] ?? col[b], q = col[b] ?? p, t = b > a ? (y - a) / (b - a) : 0; col[y] = p.map((v, c) => v * (1 - t) + q[c] * t) }
  const sm = col.map((_, y) => [0, 1, 2].map((c) => { let s = 0, n = 0; for (let k = -420; k <= 420; k++) { const r = col[y + k]; if (r) { s += r[c]; n++ } } return s / n }))
  const o = new Float32Array(W * H * 3); let seed = 7
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    seed = (seed * 1103515245 + 12345) & 0x7fffffff
    const t = Math.min(1, Math.max(0, (x - A) / (B - A - 20))), e = t * t * (3 - 2 * t)
    const sh = 1 - 0.2 * Math.min(1, Math.max(0, (x - B) / 900)) - 0.06 * (y / H), g = ((seed >> 8) % 7 - 3) * 0.6
    for (let c = 0; c < 3; c++) { const ext = sm[y][c] * sh + g; o[(y * W + x) * 3 + c] = x < 1430 ? data[(y * w + x) * 3 + c] * (1 - e) + ext * e : ext }
  }
  const bloom = await sharp(cut).extract({ left: 0, top, width: 1536, height: H }).png().toBuffer()
  return sharp(await png(o, W, H)).composite([{ input: bloom, left: 0, top: 0 }]).png().toBuffer()
}
