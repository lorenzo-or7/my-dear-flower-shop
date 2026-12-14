// Recortes das fotos da loja para a prévia e o envelope. O contorno é traçado à mão (px da foto
// original) e a borda é refinada por cor. Nenhum pixel de produto é gerado.
import sharp from 'sharp'
import { ALCA, decontam, maskOf, v3 } from './retouch.mjs'

const C = 'catalogo_recortes/'
const P = (s) => s.trim().split(/\s+/).map((p) => p.split(',').map(Number))

export const CUTS = {
  // Fotos da V3. soft: ramos finos, decididos só pela cor. turn: gira para a base ficar reta na bancada.
  'c-dear-letter': { v3: 'dear-letter', band: 4, red: true, crisp: [P('400,30 950,30 940,206 905,180 480,165 420,215'), P('305,800 340,800 340,1070 1050,1070 1060,830 1110,830 1110,1130 290,1130')], poly: P('22,520 28,480 35,440 60,428 45,405 60,390 90,385 112,395 128,408 150,415 160,400 100,360 78,345 88,320 110,305 135,310 155,330 175,330 190,300 160,270 160,245 175,235 200,243 225,272 245,285 245,215 258,195 275,191 290,207 308,211 313,228 330,223 348,231 356,248 420,203 503,148 603,89 628,64 650,55 680,52 711,56 735,67 751,79 796,109 896,177 944,208 965,193 990,186 1015,187 1030,208 1045,214 1045,195 1060,182 1075,192 1076,222 1092,212 1120,199 1144,204 1138,220 1108,237 1112,262 1135,256 1155,262 1160,280 1152,302 1180,312 1195,332 1230,328 1267,333 1235,343 1246,360 1235,388 1242,412 1280,400 1320,401 1337,414 1310,436 1270,442 1240,445 1241,478 1228,516 1255,500 1276,522 1278,556 1272,570 1304,563 1308,530 1325,519 1345,528 1363,565 1350,597 1325,592 1308,574 1270,584 1266,600 1276,640 1262,663 1263,692 1255,722 1230,728 1207,716 1200,745 1180,770 1150,781 1120,793 1093,796 1084,940 1074,1107 318,1087 310,900 304,745 280,700 285,675 296,668 262,670 212,672 190,678 160,695 130,682 105,652 104,612 115,588 85,593 50,577 30,552'), soft: [P('44,190 75,198 130,270 180,340 215,420 205,470 130,400 95,290 50,210'), P('195,185 215,188 258,262 305,330 300,372 240,372 190,260'), P('1180,198 1130,245 1115,280 1160,275 1190,215'), P('1252,212 1232,218 1150,310 1140,355 1200,350 1260,232'), P('1372,288 1378,300 1300,372 1240,424 1232,405 1330,310'), P('1384,338 1384,354 1300,400 1235,445 1230,425'), P('1362,432 1230,470 1222,512 1262,502 1362,448')] },
  'c-dear-bag-sem': { v3: 'dear-bag-sem-macarons', band: 3, turn: -7, poly: P('104,630 135,490 145,455 162,388 166,378 175,330 187,290 177,262 177,243 190,226 184,185 200,165 213,152 226,166 245,166 255,155 270,150 290,158 305,172 318,188 335,205 355,195 372,200 383,214 430,215 544,232 545,225 570,222 600,225 615,245 625,252 700,259 780,262 785,240 800,220 830,218 860,212 885,222 900,245 925,237 950,234 974,246 976,276 1000,276 1018,286 1195,302 1201,312 1200,776 1097,1051 170,922') },
  'c-dear-bag-com': { v3: 'dear-bag-com-macarons', dy: 200, arc: true, band: 3, turn: 6, crisp: [P('270,-200 560,-200 840,590 725,545 640,570 440,590 400,592 300,612')], poly: P('148,950 152,925 165,915 150,885 100,845 95,838 135,822 135,800 160,775 148,735 165,710 130,650 132,622 170,610 190,592 235,590 290,612 337,612 313,400 300,200 288,40 286,0 551,0 606,134 695,332 783,520 812,586 852,560 885,563 1068,537 1077,542 1190,828 1184,1010 1173,1166 222,1258 198,1151'), hole: P('322,0 339,130 352,220 372,350 390,455 404,560 408,600 560,578 690,555 734,542 676,414 632,320 585,219 536,120 474,0') },
  'c-flower-glass': { v3: 'flower-glass', band: 3.5, glass: P('684,945 845,950 846,985 872,1012 874,1060 870,1200 860,1232 830,1256 780,1269 720,1268 670,1251 644,1226 637,1190 638,1060 641,1020 655,1000 681,985'), poly: P('445,662 450,642 473,632 463,622 475,614 500,622 512,602 525,603 522,590 535,560 565,550 570,543 590,525 620,520 655,525 690,540 705,520 700,480 720,465 750,454 780,460 798,470 815,455 840,448 870,455 900,470 922,485 926,505 918,520 945,512 947,540 968,556 1000,566 1020,560 1045,590 1030,612 1050,628 1055,604 1085,612 1086,636 1060,642 1057,658 1066,662 1088,680 1090,700 1089,735 1080,755 1062,752 1040,748 1060,765 1040,800 1018,795 1047,810 1032,824 1062,852 1021,855 1022,875 1000,890 980,913 955,896 932,870 921,890 905,930 880,945 856,956 845,956 846,985 872,1012 874,1060 870,1200 860,1232 830,1256 780,1269 720,1268 670,1251 644,1226 637,1190 638,1060 641,1020 655,1000 681,985 684,940 692,925 678,905 665,914 640,897 600,950 563,990 559,950 575,900 592,872 550,882 498,858 540,839 592,842 570,820 540,815 498,785 550,781 544,772 550,758 572,745 576,735 568,705 545,690 530,672 515,686 490,697 458,692'), soft: [P('722,78 737,25 750,62 785,200 802,250 815,240 824,290 844,290 852,462 790,468 765,452 725,400 718,320 735,290 730,240 742,225 725,150'), P('856,60 928,62 957,125 978,185 962,290 970,385 948,480 925,505 890,455 866,350 878,220 852,165'), P('650,430 682,430 712,452 712,535 690,535 648,470'), P('975,448 1002,448 1012,478 1062,478 1064,512 1022,540 1028,566 965,560 950,530'), P('368,604 420,568 485,566 520,612 475,622 440,616'), P('490,486 525,484 590,494 590,530 560,560')] },
  'c-jornal': { v3: 'jornal-my-dear', band: 3, crisp: [P('660,30 680,30 800,200 780,215 668,80 460,270 430,262'), P('376,530 410,530 500,760 820,770 870,560 900,560 880,850 480,830')], poly: P('666,58 792,210 815,198 840,200 866,214 868,231 848,238 849,262 866,274 888,292 908,278 932,290 922,322 902,350 928,372 930,398 908,382 932,412 932,438 908,456 916,480 888,492 885,555 872,640 862,710 842,780 828,796 770,800 690,797 650,806 590,812 535,795 485,775 468,758 430,685 405,642 395,600 385,550 376,522 365,502 367,490 374,470 369,440 362,430 365,400 360,385 370,352 363,330 390,310 408,296 420,285 432,270 442,264') },
  'x-chandon': { src: C + 'doces-e-bebida', poly: P('8,25 12,12 28,8 42,15 48,30 48,60 52,70 60,95 78,130 78,158 72,165 68,215 55,222 40,220 28,210 18,160 16,130 20,100 18,62 10,45') },
  'x-ursinho-pequeno': { src: C + 'ursinhos', band: 2.5, poly: P('118,243 122,236 133,228 145,228 156,236 163,240 160,248 156,258 165,272 166,295 155,301 145,298 135,302 124,295 125,282 120,270 125,255') },
  'x-ursinho-grande': { src: C + 'ursinhos', band: 2, poly: P('80,35 90,32 105,36 118,33 135,34 142,50 135,65 145,72 144,82 155,100 152,110 138,108 125,110 90,110 85,116 76,108 78,98 82,90 80,75 88,68 84,50') },
  'c-tulipas': { src: 'fotos/buque-tulipas-vermelhas', scale: 0.5, band: 11, poly: P('148,442 245,482 310,435 330,410 438,378 442,330 488,303 520,320 562,316 575,335 660,326 662,285 675,268 715,272 735,255 762,253 785,275 810,270 814,300 805,318 870,314 950,322 1050,365 1150,430 1245,520 1285,560 1308,588 1312,640 1330,715 1332,780 1322,830 1300,835 1100,870 860,918 868,930 866,1040 515,1040 545,960 590,930 500,885 400,835 180,755 175,680 200,610 155,560') },
}

const svgMask = async (w, h, pts, stroke, color) =>
  sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><rect width="100%" height="100%" fill="#000"/><polygon points="${pts}" fill="#fff" ${stroke ? `stroke="${color}" stroke-width="${stroke}" stroke-linejoin="round"` : ''}/></svg>`))
    .toColourspace('b-w').raw().toBuffer()

/** Mistura gaussiana simples: k-means + variância diagonal em espaço opponent */
function model(px, k = 7) {
  let mu = Array.from({ length: k }, (_, i) => [...px[Math.floor(((i + 0.5) / k) * px.length)]])
  let lab = new Uint8Array(px.length)
  for (let it = 0; it < 12; it++) {
    const s = mu.map(() => [0, 0, 0, 0])
    px.forEach((p, i) => {
      let b = 0, bd = Infinity
      mu.forEach((m, j) => { const d = (p[0] - m[0]) ** 2 + (p[1] - m[1]) ** 2 + (p[2] - m[2]) ** 2; if (d < bd) { bd = d; b = j } })
      lab[i] = b; s[b][0] += p[0]; s[b][1] += p[1]; s[b][2] += p[2]; s[b][3]++
    })
    mu = s.map((v, j) => (v[3] ? [v[0] / v[3], v[1] / v[3], v[2] / v[3]] : mu[j]))
  }
  const va = mu.map(() => [60, 60, 60]), n = mu.map(() => 1)
  px.forEach((p, i) => { const j = lab[i]; n[j]++; for (let c = 0; c < 3; c++) va[j][c] += (p[c] - mu[j][c]) ** 2 })
  va.forEach((v, j) => { for (let c = 0; c < 3; c++) v[c] = v[c] / n[j] + 30 })
  return (p) => {
    let s = 1e-12
    for (let j = 0; j < k; j++) {
      const v = va[j], m = mu[j]
      s += (n[j] / px.length) * Math.exp(-0.5 * ((p[0] - m[0]) ** 2 / v[0] + (p[1] - m[1]) ** 2 / v[1] + (p[2] - m[2]) ** 2 / v[2])) / Math.sqrt(v[0] * v[1] * v[2])
    }
    return Math.log(s)
  }
}
const box = (a, w, h, r) => {
  const t = new Float32Array(w * h), o = new Float32Array(w * h)
  for (let y = 0; y < h; y++) for (let x = 0, s = 0, n = 0; x < w + r; x++) { if (x < w) { s += a[y * w + x]; n++ } if (x - 2 * r - 1 >= 0) { s -= a[y * w + x - 2 * r - 1]; n-- } if (x - r >= 0) t[y * w + x - r] = s / n }
  for (let x = 0; x < w; x++) for (let y = 0, s = 0, n = 0; y < h + r; y++) { if (y < h) { s += t[y * w + x]; n++ } if (y - 2 * r - 1 >= 0) { s -= t[(y - 2 * r - 1) * w + x]; n-- } if (y - r >= 0) o[(y - r) * w + x] = s / n }
  return o
}

export async function cutout(key, root, prep) {
  const c = CUTS[key], k = c.v3 ? 1 : c.scale ?? 2, dy = c.dy ?? 0
  const raw = c.v3 ? await v3(c.v3) : await prep(`${root}/${c.src}.webp`) // foto já tratada, em tamanho final
  const { data: full, info: fi } = await sharp(raw).removeAlpha().raw().toBuffer({ resolveWithObject: true })
  const meta = c.v3 ? fi : await sharp(`${root}/${c.src}.webp`).metadata()
  const w = Math.round(meta.width * k), h = Math.round(meta.height * k), N = w * h
  const rgb = await sharp(raw).removeAlpha().resize(w, h, { fit: 'fill' }).raw().toBuffer()
  const str = (q) => q.map(([x, y]) => `${x * k},${(y + dy) * k}`).join(' ')
  const pts = str(c.poly)
  const bw = (c.band ?? 4) * (c.scale || c.v3 ? k * 2 : k)
  const inner = await svgMask(w, h, pts, bw * 1.6, '#000')
  const outer = await svgMask(w, h, pts, bw * 1.6, '#fff')
  const far = await svgMask(w, h, pts, bw * 9, '#fff')
  const hard = await svgMask(w, h, pts, 0)
  if (c.hole) {
    const o = str(c.hole), big = await svgMask(w, h, o, bw * 1.6, '#fff'), sm = await svgMask(w, h, o, bw * 1.6, '#000'), hd = await svgMask(w, h, o, 0)
    for (let i = 0; i < N; i++) { inner[i] = Math.min(inner[i], 255 - big[i]); outer[i] = Math.min(outer[i], 255 - sm[i]); hard[i] = Math.min(hard[i], 255 - hd[i]) }
  }
  const soft = new Uint8Array(N)
  for (const q of c.soft ?? []) { const m = await svgMask(w, h, str(q), 0); for (let i = 0; i < N; i++) if (m[i] > 128 && inner[i] <= 250) soft[i] = 1 }
  const crisp = new Uint8Array(N), edge = await maskOf(w, h, `<polygon points="${pts}"/>${c.arc ? `<path d="${ALCA(dy)}"/>` : ''}${c.hole ? `<polygon points="${str(c.hole)}" fill="#000"/>` : ''}`, 0.7)
  for (const q of c.crisp ?? []) { const m = await svgMask(w, h, str(q), 0); for (let i = 0; i < N; i++) if (m[i] > 128) crisp[i] = 1 }
  const px = (i) => { const r = rgb[i * 3], g = rgb[i * 3 + 1], b = rgb[i * 3 + 2]; return [(r + g + b) / 3 * 0.8, (r - g) * 1.1, ((r + g) / 2 - b) * 1.1] }
  const F = [], B = []
  for (let i = 0; i < N; i += 2) { if (inner[i] > 250) F.push(px(i)); else if (outer[i] < 5 && far[i] > 5 && !soft[i]) B.push(px(i)) }
  const thin = (a) => a.length > 16000 ? a.filter((_, i) => i % Math.ceil(a.length / 16000) === 0) : a
  const lf = model(thin(F)), lb = model(thin(B))
  // ramos: modelos locais, porque a planta fina e o fundo mudam de uma ponta à outra
  const local = []
  for (const q of c.soft ?? []) {
    const m = await svgMask(w, h, str(q), 0), ring = await svgMask(w, h, str(q), 70, '#fff'), b = []
    for (let i = 0; i < N; i++) if (ring[i] > 128 && m[i] < 5 && outer[i] < 5 && !soft[i]) b.push(px(i))
    local.push([m, b.length > 300 ? model(thin(b), 5) : lb])
  }
  const rad = Math.max(1, Math.round(bw * 0.45)), prior = box(box(Float32Array.from(hard, (v) => v / 255), w, h, rad), w, h, rad)
  const p = new Float32Array(N)
  for (let i = 0; i < N; i++) {
    if (inner[i] > 250) p[i] = 1
    else if (soft[i]) { const q = px(i), l = local.find(([m]) => m[i] > 128)[1]; const s = Math.min(8, Math.max(-8, -l(q) - 13.2)); p[i] = 1 / (1 + Math.exp(-1.1 * s)); if (c.red) p[i] = Math.min(1, Math.max(0, (rgb[i * 3] - rgb[i * 3 + 1] - 34) / 34)) }
    else if (outer[i] < 5) p[i] = 0
    else { const q = px(i); const pr = Math.min(0.97, Math.max(0.03, prior[i])); p[i] = 1 / (1 + Math.exp(-(0.55 * (lf(q) - lb(q)) + 1.5 * Math.log(pr / (1 - pr))))) }
  }
  // filtro guiado: a borda acompanha o contraste da foto
  const I = Float32Array.from({ length: N }, (_, i) => (rgb[i * 3] * 0.3 + rgb[i * 3 + 1] * 0.59 + rgb[i * 3 + 2] * 0.11) / 255)
  const r = Math.max(2, Math.round(bw * 0.4)), mul = (a, b) => a.map((v, i) => v * b[i])
  const mI = box(I, w, h, r), mp = box(p, w, h, r), cI = box(mul(I, I), w, h, r), cp = box(mul(I, p), w, h, r)
  const a = new Float32Array(N), b = new Float32Array(N)
  for (let i = 0; i < N; i++) { a[i] = (cp[i] - mI[i] * mp[i]) / (cI[i] - mI[i] ** 2 + 0.0008); b[i] = mp[i] - a[i] * mI[i] }
  const ma = box(a, w, h, r), mb = box(b, w, h, r)
  let A = new Float32Array(N)
  for (let i = 0; i < N; i++) {
    let v = inner[i] > 250 ? 1 : soft[i] ? Math.min(1, Math.max(0, (p[i] - 0.25) / 0.5)) : outer[i] < 5 ? 0 : Math.min(1, Math.max(0, (ma[i] * I[i] + mb[i] - 0.5) / 0.36))
    A[i] = crisp[i] ? Math.min(1, edge[i] / 250) : v * v * (3 - 2 * v)
  }
  if (c.glass) {
    // vidro: o que é madeira vista através dele fica translúcido; hastes, brilhos e barbante não
    const g = await svgMask(w, h, str(c.glass), 0), wood = new Float32Array(N)
    for (let i = 0; i < N; i++) if (g[i] > 128) { const R = rgb[i * 3], G = rgb[i * 3 + 1], B2 = rgb[i * 3 + 2]; wood[i] = Math.max(0, 1 - Math.hypot((R - G - 26) / 22, (G - B2 - 24) / 24)) * Math.min(1, Math.max(0, (190 - R) / 50)) }
    const s = box(wood, w, h, 2); for (let i = 0; i < N; i++) A[i] *= 1 - 0.72 * Math.min(1, s[i] * 1.5)
  }
  if (fi.width !== w) { const m = await sharp(Buffer.from(A.map((v) => v * 255)), { raw: { width: w, height: h, channels: 1 } }).resize(fi.width, fi.height, { fit: 'fill' }).toColourspace('b-w').raw().toBuffer(); A = Float32Array.from(m, (v) => v / 255) }
  // suaviza o serrilhado sem engordar o contorno
  const M = box(A, fi.width, fi.height, 1); A = A.map((v, i) => (c.glass && v > 0.2 && v < 0.98 ? v : Math.min(1, Math.max(0, (M[i] - 0.18) / 0.74))))
  let png = await decontam(Float32Array.from(full), A, fi.width, fi.height, c.glass ? 0.28 : 0.97)
  if (c.turn) png = await sharp(png).rotate(c.turn, { background: { r: 0, g: 0, b: 0, alpha: 0 } }).png().toBuffer()
  return sharp(png).trim({ background: { r: 0, g: 0, b: 0, alpha: 0 }, threshold: 8 }).png().toBuffer()
}
