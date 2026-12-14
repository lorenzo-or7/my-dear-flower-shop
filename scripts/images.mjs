// Gera public/img e src/data/images.gen.ts a partir de assets-source (originais, fora do bundle).
import sharp from 'sharp'
import fs from 'node:fs'
import { CUTS, cutout } from './cutouts.mjs'
import { heroCutout } from './hero-cutout.mjs'
import { heroWide, small } from './photo.mjs'
import { makePieces } from './pieces.mjs'
import { v3 } from './retouch.mjs'

const SRC = 'assets-source'
const OUT = 'public/img'
fs.rmSync(OUT, { recursive: true, force: true })
fs.mkdirSync(OUT, { recursive: true })
const manifest = {}

async function emit(key, input, widths, { quality = 80, alpha = false } = {}) {
  const meta = await sharp(input).metadata()
  const srcs = []
  for (const w of [...new Set(widths.map((w) => Math.min(w, meta.width)))]) {
    const file = `${key}-${w}.webp`
    await sharp(input).resize({ width: w }).webp({ quality, alphaQuality: alpha ? 90 : 100, effort: 6 }).toFile(`${OUT}/${file}`)
    srcs.push([w, `img/${file}`])
  }
  manifest[key] = { w: meta.width, h: meta.height, srcs }
}

// Fotos em alta
for (const f of fs.readdirSync(`${SRC}/fotos`)) {
  await emit(f.replace('.webp', ''), `${SRC}/fotos/${f}`, [480, 800, 1200, 1536], { quality: 82 })
}

// Fotos da V3: substituem as versões pequenas do catálogo com o mesmo nome.
// A Dear Bag com macarons entra sem retoque: a base e a alça completadas só servem ao recorte.
const PURA = 'dear-bag-com-macarons.webp'
const V3 = fs.readdirSync(`${SRC}/fotos-v3`)
for (const f of V3) await emit(f.replace('.webp', ''), f === PURA ? `${SRC}/fotos-v3/${f}` : await v3(f.replace('.webp', '')), [480, 800, 1200, 1909], { quality: 84 })

// Recortes do catálogo: pequenos na origem (143 a 455 px). Ver scripts/photo.mjs.
const prepared = new Map()
const prep = async (p) => {
  if (!prepared.has(p)) prepared.set(p, p.includes('/fotos/') ? fs.readFileSync(p) : await small(p))
  return prepared.get(p)
}
for (const f of fs.readdirSync(`${SRC}/catalogo_recortes`)) {
  if (V3.includes(f)) continue
  let b = await prep(`${SRC}/catalogo_recortes/${f}`)
  // canto dobrado da página do PDF
  if (f === 'ursinhos.webp') b = await sharp(b).extract({ left: 0, top: 0, width: 588, height: 630 }).png().toBuffer()
  const { width } = await sharp(b).metadata()
  await emit(f.replace('.webp', ''), b, [Math.round(width / 2), width], { quality: 86 })
}

// Hero: cena de ponta a ponta e versão vertical para celular
const heroSrc = `${SRC}/fotos/buque-colorido.webp`
const heroCut = await heroCutout(heroSrc)
const wide = await heroWide(heroSrc, heroCut)
await emit('hero', wide, [1400, 2100, 3000], { quality: 80 })
await emit('hero-vertical', await sharp(heroSrc).extract({ left: 0, top: 250, width: 1500, height: 1500 }).png().toBuffer(), [480, 800, 1200], { quality: 80 })

// Peças recortadas: envelope da home e bancada do Monte seu presente
for (const key of Object.keys(CUTS)) {
  const b = await cutout(key, SRC, prep)
  const { width } = await sharp(b).metadata()
  await emit(key, b, width > 600 ? [480, 960, width] : [width], { quality: 86, alpha: true })
}

// Logo: fundo rosado vira transparência; traço e proporções originais preservados
async function inkToAlpha(p, region) {
  let img = sharp(p).removeAlpha()
  if (region) img = img.extract(region)
  const { data, info } = await img.raw().toBuffer({ resolveWithObject: true })
  const n = info.width * info.height
  const L = new Float32Array(n)
  for (let i = 0; i < n; i++) L[i] = 0.299 * data[i * 3] + 0.587 * data[i * 3 + 1] + 0.114 * data[i * 3 + 2]
  const s = Float32Array.from(L).sort()
  const ink = s[Math.floor(n * 0.012)], paper = s[Math.floor(n * 0.5)] - 5
  const c = [0, 0, 0]; let k = 0
  for (let i = 0; i < n; i++) if (L[i] <= ink + 6) { c[0] += data[i * 3]; c[1] += data[i * 3 + 1]; c[2] += data[i * 3 + 2]; k++ }
  const out = Buffer.alloc(n * 4)
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < 3; j++) out[i * 4 + j] = Math.round(c[j] / k)
    out[i * 4 + 3] = Math.max(0, Math.min(255, Math.round((255 * (paper - L[i])) / (paper - ink))))
  }
  console.log(p, 'traço', c.map((v) => Math.round(v / k)))
  const png = await sharp(out, { raw: { width: info.width, height: info.height, channels: 4 } }).png().toBuffer()
  return sharp(png).trim({ threshold: 40 }).png().toBuffer()
}
const logo = `${SRC}/identidade/logo-oficial.webp`
await emit('logo', await inkToAlpha(logo), [320, 640], { quality: 90, alpha: true })
await emit('logo-selo', await inkToAlpha(logo, { left: 440, top: 200, width: 420, height: 460 }), [160, 400], { quality: 90, alpha: true })
await emit('logo-nome', await inkToAlpha(logo, { left: 180, top: 668, width: 920, height: 282 }), [240, 480, 900], { quality: 90, alpha: true })
await emit('or7', await sharp(`${SRC}/identidade/or7-marca-dagua.webp`).trim({ threshold: 5 }).png().toBuffer(), [360, 720], { quality: 90, alpha: true })

const pieces = await makePieces({ seal: await inkToAlpha(logo, { left: 440, top: 200, width: 420, height: 460 }), name: await inkToAlpha(logo, { left: 180, top: 668, width: 920, height: 282 }) })
for (const [key, b] of Object.entries(pieces)) await emit(key, b, key.startsWith('x-') ? [240, 480] : [480, 960, 1331], { quality: 86, alpha: true })

// Favicons a partir do símbolo aprovado
const fav = `${SRC}/identidade/favicon-aprovado.png`
const tight = await sharp(fav).extract({ left: 235, top: 200, width: 784, height: 850 }).resize(850, 850, { fit: 'contain', background: '#fdf4ee' }).png().toBuffer()
await sharp(tight).resize(16, 16).png().toFile('public/favicon-16.png')
await sharp(tight).resize(32, 32).png().toFile('public/favicon-32.png')
await sharp(fav).resize(180, 180).png().toFile('public/apple-touch-icon.png')
await sharp(`${SRC}/fotos/buque-tulipas-vermelhas.webp`).resize(1200, 630, { fit: 'cover', position: 'centre' }).jpeg({ quality: 82 }).toFile('public/og.jpg')

fs.writeFileSync('src/data/images.gen.ts',
  `// Gerado por scripts/images.mjs. Não editar à mão.\nexport interface Img { w: number; h: number; srcs: [number, string][] }\nexport const images = ${JSON.stringify(manifest, null, 1)} as unknown as Record<ImageKey, Img>\nexport type ImageKey =\n${Object.keys(manifest).map((k) => `  | '${k}'`).join('\n')}\n`)
