import type { ExtraId, Product } from './catalog'
import type { ImageKey } from './images.gen'

/** w: largura na cena (%). pocket: a base fica dentro do envelope. sink: quanto desce no envelope (%). */
export interface Piece { img: ImageKey; w: number; pocket?: boolean; sink?: number; /** trecho que encosta na mesa: folga da sombra à esquerda e à direita, em % */ base?: [number, number] }

// Os cinco tamanhos usam o mesmo buquê de referência: só a escala muda, como estimativa.
// Tamanhos crescem como os buquês reais (23 a 60 cm), comprimidos para caber na mesma cena
const PIECES: Record<string, Piece> = {
  'hand-tied/mini': { img: 'c-hand-tied', w: 34, pocket: true, sink: 9 },
  'hand-tied/pequeno': { img: 'c-hand-tied', w: 43, pocket: true, sink: 11 },
  'hand-tied/medio': { img: 'c-hand-tied', w: 53, pocket: true, sink: 14 },
  'hand-tied/grande': { img: 'c-hand-tied', w: 63, pocket: true, sink: 16 },
  'hand-tied/enorme': { img: 'c-hand-tied', w: 72, pocket: true, sink: 19 },
  'jornal-my-dear': { img: 'c-jornal', w: 43, pocket: true, sink: 14 },
  'dear-letter': { img: 'c-dear-letter', w: 64, base: [23, 21] },
  'dear-bag/sem-macarons': { img: 'c-dear-bag-sem', w: 51, base: [7, 6] },
  'dear-bag/com-macarons': { img: 'c-dear-bag-com', w: 51, base: [5, 5] },
  'flower-glass': { img: 'c-flower-glass', w: 44, base: [34, 30] },
  'conjunto-01': { img: 'c-conjunto-01', w: 68 },
  'conjunto-02': { img: 'c-conjunto-02', w: 59 },
  'conjunto-03': { img: 'c-conjunto-03', w: 64 },
  'conjunto-04': { img: 'c-conjunto-04', w: 66 },
}
export const pieceFor = (p: Product | undefined, variantId: string): Piece | undefined =>
  p && (PIECES[`${p.id}/${variantId}`] ?? PIECES[p.id])

/** Lugar de cada complemento na mesa: lado, fileira e largura (% da cena) */
export interface Spot { img: ImageKey; side: 'l' | 'r'; back?: boolean; w: number }
export const spots: Partial<Record<ExtraId, Spot>> = {
  sacola: { img: 'x-sacola', side: 'l', back: true, w: 20 },
  'vela-grande-quadrada': { img: 'x-vela-grande-quadrada', side: 'l', back: true, w: 11 },
  'vela-grande-redonda': { img: 'x-vela-grande-redonda', side: 'l', back: true, w: 9 },
  'ursinho-grande': { img: 'x-ursinho-grande', side: 'l', w: 12 },
  'macarons-2': { img: 'x-macarons-2', side: 'l', w: 14 },
  'vela-pequena-quadrada': { img: 'x-vela-pequena-quadrada', side: 'l', w: 7 },
  'vela-pequena-redonda': { img: 'x-vela-pequena-redonda', side: 'l', w: 9.5 },
  'chandon-baby': { img: 'x-chandon', side: 'r', back: true, w: 8.5 },
  'cartao-postal': { img: 'x-cartao-postal', side: 'r', back: true, w: 23 },
  'vela-media-redonda': { img: 'x-vela-media-redonda', side: 'r', back: true, w: 9.5 },
  'macarons-4': { img: 'x-macarons-4', side: 'r', w: 14 },
  'beneditos-2': { img: 'x-beneditos-2', side: 'r', w: 15 },
  'ursinho-pequeno': { img: 'x-ursinho-pequeno', side: 'r', w: 8 },
}
export const extraImg = (id: string): ImageKey | undefined => spots[id as ExtraId]?.img
