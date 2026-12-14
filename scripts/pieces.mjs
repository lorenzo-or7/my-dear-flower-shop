// Peças ilustrativas da prévia. As fotos da loja para estes itens têm de 46 a 160 px; aqui eles são
// desenhados em alta no mesmo formato, com flores e papel recortados das fotos da V3.
import sharp from 'sharp'
import { decontam, keyed, rawOf, v3 } from './retouch.mjs'

const svg = (w, h, body) => Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${body}</svg>`)
const layer = (w, h, list) => sharp({ create: { width: w, height: h, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } }).composite(list).png().toBuffer()
const trim = (b) => sharp(b).trim({ background: { r: 0, g: 0, b: 0, alpha: 0 }, threshold: 6 }).png().toBuffer()
const fit = (b, width, rot = 0) => sharp(b).resize({ width: Math.round(width) }).rotate(rot, { background: { r: 0, g: 0, b: 0, alpha: 0 } }).png().toBuffer()
const grain = (id, o = 0.1) => `<filter id="${id}" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".7" numOctaves="3"/><feColorMatrix values="0 0 0 0 .35 0 0 0 0 .28 0 0 0 0 .2 0 0 0 ${o} 0"/><feComposite in2="SourceGraphic" operator="in" result="n"/><feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="n"/></feMerge></filter>`
const lin = (id, stops, v = false) => `<linearGradient id="${id}" ${v ? 'x1="0" y1="0" x2="0" y2="1"' : ''}>${stops.map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}" ${a != null ? `stop-opacity="${a}"` : ''}/>`).join('')}</linearGradient>`

/** Laço de cetim creme */
const bow = (x, y, s, r = 0, long = 1) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})"><g stroke="#c9b795" stroke-width="1">
<path d="M-4 4C-20 ${40 * long} -34 ${64 * long} -46 ${96 * long}L-26 ${92 * long}L-18 ${104 * long}C-10 ${66 * long} 4 34 8 6Z" fill="url(#ct)"/><path d="M4 4C18 ${38 * long} 26 ${66 * long} 34 ${100 * long}L48 ${88 * long}L60 ${92 * long}C46 ${52 * long} 26 24 10 2Z" fill="url(#ct)"/>
<path d="M0 0C-26 -44 -78 -48 -84 -22C-88 2 -44 18 0 4Z" fill="url(#ct)"/><path d="M-6 -1C-30 -24 -62 -30 -68 -18C-66 -6 -34 4 -6 2Z" fill="#cdbb9a"/>
<path d="M0 0C26 -44 78 -48 84 -22C88 2 44 18 0 4Z" fill="url(#ct)"/><path d="M6 -1C30 -24 62 -30 68 -18C66 -6 34 4 6 2Z" fill="#cdbb9a"/><rect x="-12" y="-10" width="24" height="20" rx="7" fill="url(#ct)"/></g></g>`
const CETIM = `<linearGradient id="ct" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fffaf0"/><stop offset=".35" stop-color="#e6d8bd"/><stop offset=".6" stop-color="#fdf6e8"/><stop offset="1" stop-color="#d8c8a8"/></linearGradient>`

/** Cartão da frente, retificado. O canto coberto pela cesta recebe o papel do próprio cartão. */
async function cardFlat() {
  const s = await rawOf(await v3('cartao-postal')), W = 900, H = 640, A = [436, 264], B = [1066, 668], D = [158, 716], C = [774, 1066], o = new Float32Array(W * H * 3)
  const paper = [0, 1, 2].map((c) => { let t = 0; for (let y = 925; y < 945; y++) for (let x = 800; x < 830; x++) t += s.d[(y * s.w + x) * 3 + c]; return t / 600 })
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const u = x / W, v = y / H, at = (n) => (A[n] * (1 - u) + B[n] * u) * (1 - v) + (D[n] * (1 - u) + C[n] * u) * v, X = at(0), Y = at(1)
    const x0 = X | 0, y0 = Y | 0, fx = X - x0, fy = Y - y0, hid = Math.min(1, Math.max(0, (Y - 958 - Math.max(0, X - 560) * 0.18) / 12)) * (X > 500 ? 1 : 0)
    for (let c = 0; c < 3; c++) { const g = (i, j) => s.d[(Math.min(s.h - 1, y0 + j) * s.w + x0 + i) * 3 + c]; o[(y * W + x) * 3 + c] = paper[c] * hid + (1 - hid) * ((g(0, 0) * (1 - fx) + g(1, 0) * fx) * (1 - fy) + (g(0, 1) * (1 - fx) + g(1, 1) * fx) * fy) }
  }
  return { d: o, w: W, h: H }
}
const toPng = ({ d, w, h }) => sharp(Buffer.from(Uint8ClampedArray.from(d)), { raw: { width: w, height: h, channels: 3 } }).png().toBuffer()

/** Ramo desidratado: o papel branco do cartão vira transparência */
async function spray(flat) {
  const { d, w, h } = flat, a = new Float32Array(w * h)
  const m = await sharp(svg(w, h, '<rect width="100%" height="100%"/><path d="M20 6H640V400H20Z" fill="#fff"/>')).toColourspace('b-w').raw().toBuffer()
  for (let i = 0; i < w * h; i++) { const R = d[i * 3], G = d[i * 3 + 1], B = d[i * 3 + 2], sat = Math.max(R, G, B) - Math.min(R, G, B); a[i] = m[i] > 128 ? Math.min(1, Math.max(0, (sat - 22) / 34 + Math.max(0, 120 - R) / 60)) : 0 }
  return trim(await decontam(d, a, w, h))
}

export async function makePieces({ seal, name }) {
  const out = {}, flat = await cardFlat(), card = await toPng(flat), dried = await spray(flat)
  const photo = await v3('cartao-postal')
  const petal = async (cx, cy, r) => sharp(await sharp(photo).extract({ left: cx - r, top: cy - r, width: 2 * r, height: 2 * r }).png().toBuffer())
    .composite([{ input: svg(2 * r, 2 * r, `<path d="${Array.from({ length: 18 }, (_, i) => { const a = i / 18 * 6.283, q = r * (i % 2 ? 0.97 : 0.78); return `${i ? 'L' : 'M'}${r + Math.cos(a) * q} ${r + Math.sin(a) * q}` }).join('')}Z" fill="#fff"/>`), blend: 'dest-in' }]).png().toBuffer()
  const P = await Promise.all([[491, 481, 34], [478, 555, 33], [396, 505, 34], [545, 545, 38], [704, 309, 25], [655, 250, 38], [590, 640, 36], [690, 365, 26], [568, 435, 26]].map((a) => petal(...a)))
  let seed = 5; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647

  // ---------- cartão em caixa de acetato ----------
  out['x-cartao-postal'] = await layer(960, 710, [
    { input: svg(960, 710, `<rect x="6" y="6" width="948" height="698" rx="8" fill="#fff" fill-opacity=".42"/><path d="M30 672H930V690H30Z" fill="#8f8577" fill-opacity=".35"/>`), left: 0, top: 0 },
    { input: card, left: 30, top: 28 },
    { input: svg(960, 710, `<defs>${lin('s', [[0, '#fff', 0.5], [0.18, '#fff', 0], [0.6, '#fff', 0], [0.75, '#fff', 0.22], [0.83, '#fff', 0]])}</defs><rect x="30" y="28" width="900" height="640" fill="url(#s)"/><g fill="none" stroke="#fff"><rect x="7" y="7" width="946" height="696" rx="8" stroke-width="5" stroke-opacity=".85"/><rect x="26" y="24" width="908" height="648" stroke-width="3" stroke-opacity=".7"/><path d="M7 7L26 24M953 7L934 24M7 703L26 672M953 703L934 672" stroke-width="3" stroke-opacity=".7"/></g><rect x="4" y="4" width="952" height="702" rx="9" fill="none" stroke="#8d8374" stroke-opacity=".45" stroke-width="2"/>`), left: 0, top: 0 },
  ])

  // ---------- velas ----------
  const label = await sharp(name).resize({ width: 120 }).png().toBuffer()
  const ring = async (n, at, size) => { const L = []; for (let i = 0; i < n; i++) { const [x, y, k] = at(i / n); const s = size * (0.75 + rnd() * 0.55) * k, b = await sharp(await fit(P[Math.floor(rnd() * P.length)], s, rnd() * 360)).resize({ width: Math.round(s * 1.25), height: Math.round(s * 0.86), fit: 'fill' }).png().toBuffer(); L.push({ input: b, left: Math.round(x - s * 0.62), top: Math.round(y - s * 0.5), y }) } return L.sort((a, b) => a.y - b.y).map(({ input, left, top }) => ({ input, left, top })) }
  const round = async (hcm) => {
    const w = 420, ry = 74, body = hcm * 64, h = Math.round(ry * 2 + body + 60), cy = ry + 44, x0 = 14, x1 = w - 14, rx = (x1 - x0) / 2
    const wax = svg(w, h, `<defs>${grain('g', 0.07)}${lin('b', [[0, '#d9c7ab'], [0.16, '#f0e5d2'], [0.42, '#fdf8ee'], [0.72, '#efe3cf'], [1, '#cdb999']])}<radialGradient id="t"><stop offset="0" stop-color="#fffaf0"/><stop offset=".7" stop-color="#f8f0e1"/><stop offset="1" stop-color="#eadcc5"/></radialGradient></defs>
<path d="M${x0} ${cy}V${cy + body - 8}C${x0} ${cy + body + ry * 1.15} ${x1} ${cy + body + ry * 1.15} ${x1} ${cy + body - 8}V${cy}Z" fill="url(#b)" filter="url(#g)"/><ellipse cx="${w / 2}" cy="${cy}" rx="${rx}" ry="${ry}" fill="url(#t)"/><ellipse cx="${w / 2}" cy="${cy + 3}" rx="${rx * 0.55}" ry="${ry * 0.5}" fill="#fffdf6" opacity=".8"/>`)
    const L = [{ input: wax, left: 0, top: 0 }]
    if (body > 120) L.push({ input: label, left: w / 2 - 60, top: Math.round(cy + ry + body * 0.36) })
    L.push(...await ring(30, (t) => { const a = t * 6.283; return [w / 2 + Math.cos(a) * rx * 0.83, cy + Math.sin(a) * ry * 0.8, 0.9 + 0.2 * Math.sin(a)] }, 58))
    L.push({ input: svg(w, h, `<path d="M${w / 2} ${cy + 4}C${w / 2 - 3} ${cy - 18} ${w / 2 + 5} ${cy - 26} ${w / 2 + 2} ${cy - 46}" stroke="#f1e6d2" stroke-width="7" stroke-linecap="round" fill="none"/><path d="M${w / 2 + 3} ${cy - 30}L${w / 2 + 2} ${cy - 46}" stroke="#b7a68a" stroke-width="6" stroke-linecap="round"/>`), left: 0, top: 0 })
    return trim(await layer(w, h, L))
  }
  const square = async (wcm, hcm) => {
    const u = 70, s = wcm * u, d = s * 0.34, sk = s * 0.26, w = Math.round(s + sk + 30), h = Math.round(d + hcm * u + 60), x = 14, y = d + 44, b = y + hcm * u - 10
    const wax = svg(w, h, `<defs>${grain('g', 0.07)}${lin('f', [[0, '#f1e7d5'], [0.5, '#fdf9ef'], [1, '#eee2cd']])}${lin('r', [[0, '#dccbb0'], [1, '#cbb695']])}</defs><g stroke-linejoin="round"><path d="M${x} ${y}H${x + s}V${b}H${x}Z" fill="url(#f)" filter="url(#g)"/><path d="M${x + s} ${y}L${x + s + sk} ${y - d}V${b - d * 0.8}L${x + s} ${b}Z" fill="url(#r)"/><path d="M${x} ${y}L${x + sk} ${y - d}H${x + s + sk}L${x + s} ${y}Z" fill="#fbf4e6" stroke="#eee1cb" stroke-width="3"/></g>`)
    const L = [{ input: wax, left: 0, top: 0 }, { input: await sharp(label).resize({ width: Math.round(s * 0.42) }).png().toBuffer(), left: Math.round(x + s * 0.29), top: Math.round(y + hcm * u * 0.45) }]
    const C = [[x, y], [x + s, y], [x + s + sk, y - d], [x + sk, y - d]]
    L.push(...await ring(26, (t) => { const q = t * 4, i = Math.floor(q), f = q - i, [a, e] = [C[i], C[(i + 1) % 4]], cx = x + (s + sk) / 2, cy = y - d / 2; return [cx + (a[0] + (e[0] - a[0]) * f - cx) * 0.84, cy + (a[1] + (e[1] - a[1]) * f - cy) * 0.72, 1] }, s * 0.16 + 10))
    const cx = x + (s + sk) / 2, cy = y - d / 2
    L.push({ input: svg(w, h, `<path d="M${cx} ${cy + 4}C${cx - 3} ${cy - 14} ${cx + 4} ${cy - 24} ${cx + 1} ${cy - 40}" stroke="#f1e6d2" stroke-width="7" stroke-linecap="round" fill="none"/>`), left: 0, top: 0 })
    return trim(await layer(w, h, L))
  }
  out['x-vela-pequena-redonda'] = await round(2.5); out['x-vela-media-redonda'] = await round(5); out['x-vela-grande-redonda'] = await round(9)
  out['x-vela-pequena-quadrada'] = await square(4, 6); out['x-vela-grande-quadrada'] = await square(6, 8)

  // ---------- macarons ----------
  const mac = (x, y, r, c) => `<g transform="translate(${x} ${y})"><ellipse cx="5" cy="${r * 0.2}" rx="${r * 1.04}" ry="${r}" fill="#3a2b22" opacity=".28" filter="url(#bl)"/><circle r="${r}" fill="${c[2]}"/><circle r="${r * 0.97}" fill="none" stroke="${c[3]}" stroke-width="${r * 0.09}" stroke-dasharray="${r * 0.05} ${r * 0.035}"/><circle r="${r * 0.91}" cx="${-r * 0.03}" cy="${-r * 0.04}" fill="url(#${c[0]})"/><ellipse cx="${-r * 0.3}" cy="${-r * 0.42}" rx="${r * 0.36}" ry="${r * 0.2}" transform="rotate(-32 ${-r * 0.3} ${-r * 0.42})" fill="#fff" opacity=".34" filter="url(#bl)"/></g>`
  const cores = { r: ['mr', 0, '#d98d92', '#c8777d'], b: ['mb', 0, '#e2cfae', '#cfb88f'] }
  const box = (rows) => {
    const w = 560, rh = 236, h = rows * rh + 84, defs = `<defs>${CETIM}${grain('g', 0.06)}<filter id="bl" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="5"/></filter><radialGradient id="mr" cx=".4" cy=".32" r=".75"><stop offset="0" stop-color="#f9c9c9"/><stop offset=".6" stop-color="#f0abae"/><stop offset="1" stop-color="#db8f94"/></radialGradient><radialGradient id="mb" cx=".4" cy=".32" r=".75"><stop offset="0" stop-color="#fffaf0"/><stop offset=".6" stop-color="#f6ead3"/><stop offset="1" stop-color="#dfcba8"/></radialGradient>${lin('p', [[0, '#ffffff'], [1, '#ebe7e2']], true)}${lin('lado', [[0, '#dcd5cc'], [1, '#c4bbb0']], true)}${lin('v', [[0, '#fff', 0.5], [0.22, '#fff', 0.05], [0.55, '#fff', 0], [0.7, '#fff', 0.3], [0.8, '#fff', 0]])}</defs>`
    let m = ''; for (let r = 0; r < rows; r++) m += mac(175, 48 + rh * (r + 0.5) - 6, 92, r % 2 ? cores.r : cores.b) + mac(375, 48 + rh * (r + 0.5) - 6, 92, r % 2 ? cores.b : cores.r)
    return sharp(svg(w, h, `${defs}<path d="M14 ${h - 34}H546L534 ${h - 6}H26Z" fill="url(#lado)"/><rect x="12" y="10" width="536" height="${h - 42}" rx="4" fill="url(#p)" filter="url(#g)"/><rect x="56" y="48" width="444" height="${h - 120}" rx="3" fill="#b9aa9b"/><rect x="56" y="48" width="444" height="22" fill="#8f8072" opacity=".45"/>${m}<rect x="56" y="48" width="444" height="${h - 120}" fill="url(#v)"/><rect x="56" y="48" width="444" height="${h - 120}" rx="3" fill="none" stroke="#fff" stroke-width="5"/>
<path d="M458 10H486V${h - 32}H458Z" fill="url(#ct)" opacity=".96"/>${bow(472, 58, 1.02, 8, 1.1)}`)).png().toBuffer()
  }
  out['x-macarons-2'] = await box(1); out['x-macarons-4'] = await box(2)

  // ---------- Beneditos: caixa fechada ----------
  out['x-beneditos-2'] = await sharp(svg(560, 330, `<defs>${CETIM}${grain('g', 0.08)}${lin('p', [[0, '#faf4e6'], [1, '#eadfc9']], true)}${lin('lado', [[0, '#d8cab0'], [1, '#bfae90']], true)}</defs><path d="M14 262H546L536 318H24Z" fill="url(#lado)"/><path d="M14 262H546V276H14Z" fill="#b5a486" opacity=".6"/><rect x="10" y="22" width="540" height="246" rx="5" fill="url(#p)" filter="url(#g)"/><rect x="11" y="23" width="538" height="244" rx="5" fill="none" stroke="#fffdf6" stroke-width="2"/><path d="M392 22H424V268L420 318H394L392 268Z" fill="url(#ct)"/>${bow(408, 120, 1.4, -6, 1)}<text x="62" y="158" font-family="Segoe Script, Brush Script MT, cursive" font-size="44" fill="#8a744f">Beneditos</text>`)).png().toBuffer()

  // ---------- sacola ----------
  const bag = (w, h, alca = true) => `<defs>${grain('g', 0.09)}${lin('f', [[0, '#cdbfb4'], [0.5, '#dacec4'], [1, '#c9bbaf']])}${lin('l', [[0, '#b3a499'], [1, '#a39489']])}${lin('ab', [[0, '#6f4430'], [0.4, '#935f46'], [0.7, '#7c4d38'], [1, '#62392a']])}</defs><g transform="translate(0 ${alca ? 190 : 10})">${alca ? `<path d="M${w * 0.34} 20C${w * 0.3} -170 ${w * 0.66} -200 ${w * 0.66} 14" fill="none" stroke="#5d3827" stroke-width="20"/>` : ''}<path d="M10 14H${w - 70}L${w - 10} 0V${h - 26}L${w - 70} ${h}H10Z" fill="#8f8075"/><path d="M${w - 70} 14L${w - 10} 0V${h - 28}L${w - 70} ${h}Z" fill="url(#l)"/><path d="M${w - 40} 7V${h - 14}" stroke="#8f8075" stroke-width="2"/><path d="M8 14H${w - 70}V${h}H8Z" fill="url(#f)" filter="url(#g)"/><path d="M8 16H${w - 70}" stroke="#efe6dd" stroke-width="3"/>`
  const drop = (w, h, y0, y1) => `<circle cx="${w * 0.27}" cy="${y0}" r="8" fill="#5a3828"/><circle cx="${w * 0.6}" cy="${y0}" r="8" fill="#5a3828"/><path d="M${w * 0.27 - 15} ${y0}C${w * 0.2} ${y1 * 0.75} ${w * 0.3} ${y1} ${w * 0.43} ${y1}C${w * 0.57} ${y1} ${w * 0.68} ${y1 * 0.75} ${w * 0.6 + 15} ${y0}L${w * 0.6 - 15} ${y0}C${w * 0.6} ${y1 * 0.66} ${w * 0.52} ${y1 - 34} ${w * 0.43} ${y1 - 34}C${w * 0.35} ${y1 - 34} ${w * 0.28} ${y1 * 0.66} ${w * 0.27 + 15} ${y0}Z" fill="url(#ab)"/>`
  const seal2 = await sharp(seal).resize({ width: 120 }).png().toBuffer(), name2 = await sharp(name).resize({ width: 230 }).png().toBuffer()
  out['x-sacola'] = await trim(await layer(620, 900, [{ input: svg(620, 900, `${bag(600, 690)}<path d="M${600 * 0.27} 40C${600 * 0.22} -190 ${600 * 0.64} -190 ${600 * 0.6} 40" fill="none" stroke="url(#ab)" stroke-width="26"/><path d="M${600 * 0.27} 40v14M${600 * 0.6} 40v14" stroke="#62392a" stroke-width="26"/></g>`), left: 0, top: 0 }, { input: name2, left: 155, top: 470 }, { input: seal2, left: 46, top: 720 }]))

  // ---------- conjuntos ----------
  const bloom = await trim(await keyed(await v3('hand-tied')))
  const bloomTop = await sharp(bloom).extract({ left: 0, top: 0, width: (await sharp(bloom).metadata()).width, height: 720 }).png().toBuffer()
  const bagBody = await layer(620, 720, [{ input: svg(620, 720, `${bag(600, 690, false)}${drop(600, 690, 70, 420)}</g>`), left: 0, top: 0 }, { input: await sharp(seal).resize({ width: 110 }).png().toBuffer(), left: 48, top: 560 }])
  /** Vela embalada em celofane com laço */
  const wrapped = await (async () => {
    const v = await fit(out['x-vela-pequena-redonda'], 250), m = await sharp(v).metadata(), w = 400, h = 640, top = h - m.height - 26
    const folds = [[-120, -20], [-84, 18], [-44, -10], [-6, 24], [36, -6], [78, 16], [122, -14]]
    return layer(w, h, [{ input: v, left: 75, top }, { input: svg(w, h, `<defs>${CETIM}${lin('c', [[0, '#fff', 0.5], [0.2, '#fff', 0.1], [0.45, '#fff', 0.34], [0.6, '#fff', 0.06], [0.82, '#fff', 0.4], [1, '#fff', 0.14]])}</defs>
<path d="M200 ${top - 60}L${200 - 150} 34L${200 - 104} 62L${200 - 60} 18L200 52L${200 + 48} 14L${200 + 96} 58L${200 + 148} 28Z" fill="url(#c)"/><path d="M188 ${top - 56}C150 ${top - 20} 60 ${top} 46 ${h - 60}C40 ${h - 18} 80 ${h - 8} 200 ${h - 8}S360 ${h - 18} 354 ${h - 60}C340 ${top} 250 ${top - 20} 212 ${top - 56}Z" fill="url(#c)"/>
<g fill="none" stroke="#fff" stroke-linecap="round">${folds.map(([x, y], i) => `<path d="M200 ${top - 60}Q${200 + x * 0.4} ${top - 190} ${200 + x * 1.2} ${44 + y}" stroke-width="${i % 2 ? 2 : 4}" stroke-opacity="${i % 2 ? 0.55 : 0.8}"/>`).join('')}<path d="M190 ${top - 50}C140 ${top} 80 ${top + 30} 62 ${h - 60}M212 ${top - 50}C262 ${top} 326 ${top + 34} 340 ${h - 64}M198 ${top - 50}C190 ${top} 130 ${top + 60} 120 ${h - 24}" stroke-width="3" stroke-opacity=".6"/></g>${bow(200, top - 56, 0.62, 0, 0.9)}`), left: 0, top: 0 }])
  })()
  /** Mini buquê desidratado em papel rosa */
  const mini = await (async () => {
    const w = 760, h = 900, d1 = await fit(dried, 520), d2 = await sharp(await fit(dried, 430, -24)).modulate({ saturation: 1.15, hue: 8, brightness: 1.1 }).png().toBuffer(), d3 = await fit(dried, 430, 26)
    return trim(await layer(w, h, [
      { input: svg(w, h, `<defs>${grain('g', 0.07)}${lin('a', [[0, '#d98a98'], [0.5, '#e7a6b0'], [1, '#cf7d8c']])}</defs><path d="M340 716C120 520 50 330 60 250C110 120 250 60 400 70C560 60 680 150 715 262C716 360 640 540 420 716Z" fill="url(#a)" filter="url(#g)"/>`), left: 0, top: 0 },
      { input: d2, left: 70, top: 60 }, { input: d3, left: 225, top: 60 }, { input: d1, left: 125, top: 150 },
      { input: svg(w, h, `<defs>${CETIM}${grain('g', 0.07)}${lin('a', [[0, '#e49aa6'], [0.55, '#d57f90'], [1, '#c06a7c']])}${lin('b', [[0, '#c56f81'], [0.5, '#de909e'], [1, '#eaabb5']])}${lin('p', [[0, '#fff'], [0.5, '#e9e4e2'], [1, '#fbf9f7']])}</defs>
<path d="M150 440C210 470 240 430 290 480C330 440 380 500 420 462C470 500 520 440 620 450L440 690H330Z" fill="url(#p)"/><g stroke="#cfc7c3" stroke-width="2" fill="none"><path d="M220 470L360 660M300 490L375 660M420 480L390 660M520 468L410 660"/></g>
<path d="M60 250C50 330 120 520 340 720L400 640C260 560 130 420 60 250Z" fill="url(#a)" filter="url(#g)"/><path d="M715 262C716 360 640 540 420 724L360 650C520 560 640 430 715 262Z" fill="url(#b)" filter="url(#g)"/><path d="M330 690C360 706 410 706 436 690L500 880C430 896 330 896 268 880Z" fill="url(#a)" filter="url(#g)"/>${bow(384, 704, 1.15, 0, 1.15)}`), left: 0, top: 0 },
    ]))
  })()
  // a sombra curta de cada peça sobre a vizinha dá profundidade ao grupo
  const put = async (b, width, left, bottom, H) => { const i = await fit(b, width), m = await sharp(i).metadata(); const sh = await sharp(await layer(m.width + 80, m.height + 80, [{ input: i, left: 40, top: 40 }])).extractChannel('alpha').blur(13).linear(0.22).toColourspace('b-w').raw().toBuffer({ resolveWithObject: true }); const s = await sharp({ create: { width: sh.info.width, height: sh.info.height, channels: 3, background: '#33271b' } }).joinChannel(sh.data, { raw: { width: sh.info.width, height: sh.info.height, channels: 1 } }).png().toBuffer(); const top = H - bottom - m.height; return [{ input: s, left: left - 40 + 8, top: top - 40 + 8 }, { input: i, left, top }] }
  const group = async (W, H, parts) => { const L = []; for (const [b, w, l, bt] of parts) L.push(...await put(b, w, l, bt, H)); return trim(await layer(W, H, L)) }
  const macs = out['x-macarons-2'], post = out['x-cartao-postal']
  out['c-conjunto-01'] = await group(1300, 1180, [[bloomTop, 800, 210, 600], [bagBody, 480, 350, 90], [wrapped, 270, 190, 50], [post, 480, 700, 46]])
  out['c-conjunto-02'] = await group(1300, 1180, [[bloomTop, 800, 210, 600], [bagBody, 480, 350, 90], [wrapped, 270, 190, 50], [macs, 290, 760, 50]])
  out['c-conjunto-03'] = await group(1200, 1100, [[bagBody, 620, 300, 120], [mini, 620, 120, 60], [wrapped, 330, 740, 46]])
  out['c-conjunto-04'] = await group(1200, 1100, [[bagBody, 620, 360, 120], [mini, 620, 90, 60], [macs, 350, 690, 50]])
  out['c-hand-tied'] = bloom
  return out
}
