// Máscara traçada à mão sobre fotos/buque-colorido.webp (1536×2048). Nada é gerado:
// os pixels são os da foto original; a máscara só separa o buquê do fundo.
// Coordenadas em px da foto, com y deslocado em 384.
import sharp from 'sharp'

const DY = 384
const outline = [
  [30, 442], [60, 418], [128, 371], [200, 331], [256, 301], [320, 266], [384, 234], [450, 204], [497, 184],
  [530, 176], [556, 170], [570, 164], [577, 172], [600, 163], [648, 154], [662, 152], [672, 148], [677, 126], [684, 106], [693, 93], [702, 97], [709, 110],
  [713, 130], [711, 144], [750, 140], [805, 138], [850, 145], [872, 150], [878, 141], [889, 139], [901, 146], [905, 158], [960, 173],
  [1020, 192], [1092, 211], [1108, 207], [1119, 210], [1123, 226], [1136, 218], [1150, 206], [1168, 204], [1188, 191], [1212, 189], [1232, 186], [1250, 187], [1254, 198],
  [1238, 211], [1229, 234], [1208, 248], [1232, 254], [1264, 264], [1296, 288], [1332, 310], [1365, 342], [1400, 387], [1435, 428], [1465, 467],
  [1420, 509], [1336, 582], [1349, 612], [1364, 651], [1411, 640], [1410, 685], [1386, 692], [1394, 725], [1399, 762], [1396, 796], [1387, 803],
  [1250, 825], [1100, 849], [965, 865], [912, 868], [926, 920], [947, 985], [946, 1022], [983, 1090], [990, 1150], [1003, 1290], [900, 1320], [700, 1333], [625, 1310],
  [430, 1188], [452, 1075], [500, 980], [565, 930], [590, 890], [640, 857], [560, 846], [420, 812], [280, 775], [155, 745], [135, 700], [123, 620], [127, 575], [108, 506],
]
export const PHOTO = { w: 1536, h: 2048 }
export async function heroCutout(src) {
  const pts = outline.map(([x, y]) => `${x},${y + DY}`).join(' ')
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${PHOTO.w}" height="${PHOTO.h}"><polygon points="${pts}" fill="#fff" stroke="#000" stroke-width="7" stroke-linejoin="round"/></svg>`
  const mask = await sharp(Buffer.from(svg)).flatten({ background: '#000' }).blur(1.1).toColourspace('b-w').raw().toBuffer()
  return sharp(await sharp(src).removeAlpha().toBuffer())
    .joinChannel(mask, { raw: { width: PHOTO.w, height: PHOTO.h, channels: 1 } })
    .png().toBuffer()
}
