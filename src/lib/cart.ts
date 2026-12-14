import { commonExtras, extraById, getVariant, isAdult, productById, type ExtraId } from '../data/catalog'

export const CUSTOM_ID = 'sob-medida'

export interface Line {
  uid: string
  /** id do catálogo ou CUSTOM_ID (pedido sob consulta, sem preço) */
  productId: string
  variantId: string
  qty: number
  extras: ExtraId[]
  choice?: string
  // Campos pessoais: ficam só em memória, nunca no localStorage
  tones?: string
  message?: string
  keychainName?: string
  idea?: string
  wantsPhotoRef?: boolean
}
export const MAX_QTY = 99
export const clampQty = (n: number) => Math.max(1, Math.min(MAX_QTY, Math.floor(Number.isFinite(n) ? n : 1)))

export const isCustom = (l: Pick<Line, 'productId'>) => l.productId === CUSTOM_ID
/** Um complemento pedido duas vezes aparece duas vezes na lista: a soma e a assinatura seguem iguais */
export const MAX_EXTRA = 12
export const maxOf = (id: ExtraId) => (extraById.get(id)?.keychain ? 1 : MAX_EXTRA)
export const countExtra = (ids: ExtraId[], id: ExtraId) => ids.reduce((n, x) => n + (x === id ? 1 : 0), 0)
export function setExtra(ids: ExtraId[], id: ExtraId, n: number): ExtraId[] {
  const rest = ids.filter((x) => x !== id)
  return [...rest, ...Array<ExtraId>(Math.max(0, Math.min(maxOf(id), n))).fill(id)]
}
export const extrasTotal = (ids: ExtraId[]) => ids.reduce((s, id) => s + (extraById.get(id)?.price ?? 0), 0)

/** Preço por unidade em centavos; "sob medida" soma só os complementos com preço */
export function unitPrice(l: Pick<Line, 'productId' | 'variantId' | 'extras'>) {
  const p = productById.get(l.productId)
  return (p ? getVariant(p, l.variantId).price : 0) + extrasTotal(l.extras)
}
export const lineTotal = (l: Line) => unitPrice(l) * l.qty
export const subtotal = (lines: Line[]) => lines.reduce((s, l) => s + lineTotal(l), 0)
export const countItems = (lines: Line[]) => lines.reduce((s, l) => s + l.qty, 0)
export const needsAdult = (lines: Line[]) => lines.some((l) => isAdult(l.productId, l.variantId, l.extras))

export function lineTitle(l: Line) {
  const p = productById.get(l.productId)
  if (!p) return { name: 'Presente sob medida', variant: '' }
  return { name: p.name, variant: p.variants.length > 1 ? getVariant(p, l.variantId).name : '' }
}

const signature = (l: Line) =>
  JSON.stringify([l.productId, l.variantId, [...l.extras].sort(), l.choice ?? '', l.tones ?? '', l.message ?? '', l.keychainName ?? '', l.idea ?? '', !!l.wantsPhotoRef])

/** Itens idênticos somam quantidade em vez de repetir linha */
export function addLine(lines: Line[], line: Line): Line[] {
  const same = lines.find((l) => signature(l) === signature(line))
  if (same) return lines.map((l) => (l === same ? { ...l, qty: clampQty(l.qty + line.qty) } : l))
  return [...lines, line]
}
export function replaceLine(lines: Line[], line: Line): Line[] {
  if (!lines.some((l) => l.uid === line.uid)) return addLine(lines, line)
  const twin = lines.find((l) => l.uid !== line.uid && signature(l) === signature(line))
  if (twin) return lines.filter((l) => l.uid !== line.uid).map((l) => (l === twin ? { ...l, qty: clampQty(l.qty + line.qty) } : l))
  return lines.map((l) => (l.uid === line.uid ? line : l))
}

// ---------- Persistência ----------
export const STORAGE_KEY = 'mydear.cart'
const VERSION = 1

export const serialize = (lines: Line[]) =>
  JSON.stringify({ v: VERSION, lines: lines.map(({ uid, productId, variantId, qty, extras, choice }) => ({ uid, productId, variantId, qty, extras, choice })) })

/** Descarta versão antiga, produto inexistente, extra incompatível ou quantidade inválida */
export function deserialize(raw: string | null): Line[] {
  if (!raw) return []
  try {
    const data = JSON.parse(raw)
    if (data?.v !== VERSION || !Array.isArray(data.lines)) return []
    const out: Line[] = []
    for (const l of data.lines) {
      const p = productById.get(l?.productId)
      if (!p && l?.productId !== CUSTOM_ID) continue
      if (p && !p.variants.some((v) => v.id === l.variantId)) continue
      if (typeof l.uid !== 'string' || !Number.isInteger(l.qty) || l.qty < 1 || l.qty > MAX_QTY) continue
      const allowed = p ? p.extras : commonExtras
      const saved: ExtraId[] = Array.isArray(l.extras) ? l.extras : []
      out.push({
        uid: l.uid, productId: l.productId, variantId: p ? l.variantId : '', qty: l.qty,
        extras: allowed.flatMap((id) => setExtra([], id, countExtra(saved, id))),
        choice: p?.choice?.options.includes(l.choice) ? l.choice : undefined,
      })
    }
    return out
  } catch {
    return []
  }
}
