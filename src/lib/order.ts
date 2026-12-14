import { extraById, getVariant, productById } from '../data/catalog'
import { countExtra, isCustom, lineTitle, lineTotal, needsAdult, subtotal, type Line } from './cart'
import { dateBR, money, plain } from './format'

export interface OrderPrefs {
  mode: '' | 'entrega' | 'retirada'
  area: string
  date: string
  giftMessage: string
  payment: string
  notes: string
}
export const emptyPrefs: OrderPrefs = { mode: '', area: '', date: '', giftMessage: '', payment: '', notes: '' }

/** Detalhes de um item, na ordem em que aparecem no carrinho e na mensagem */
export function describeLine(l: Line): string[] {
  const out: string[] = []
  const p = productById.get(l.productId)
  const size = p && (getVariant(p, l.variantId).size ?? p.size)
  if (size) out.push(size)
  if (l.choice) out.push(`${p?.choice?.label ?? 'Opção'}: ${l.choice}`)
  for (const id of new Set(l.extras)) {
    const e = extraById.get(id)!, n = countExtra(l.extras, id)
    out.push(`+ ${n > 1 ? `${n}x ` : ''}${e.name}${e.keychain && l.keychainName?.trim() ? ` ("${l.keychainName.trim()}")` : ''}: ${money(e.price * n)}${l.qty > 1 ? ' por unidade' : ''}`)
  }
  if (l.idea?.trim()) out.push(`Ideia: ${l.idea.trim()}`)
  if (l.tones?.trim()) out.push(`Preferência de tons: ${l.tones.trim()}`)
  if (l.message?.trim()) out.push(`Mensagem: "${l.message.trim()}"`)
  if (l.wantsPhotoRef) out.push('Vou enviar uma foto de referência na conversa')
  return out
}

export const linePriceLabel = (l: Line) =>
  !isCustom(l) ? money(lineTotal(l)) : lineTotal(l) ? `sob consulta + ${money(lineTotal(l))}` : 'sob consulta'

export function orderMessage(lines: Line[], prefs: OrderPrefs, adultConfirmed: boolean): string {
  const t: string[] = ['Olá, My Dear! Montei este pedido pelo site:', '']
  lines.forEach((l, i) => {
    const { name, variant } = lineTitle(l)
    t.push(`${i + 1}. ${l.qty}x ${name}${variant ? ` (${variant})` : ''}: ${linePriceLabel(l)}`)
    for (const d of describeLine(l)) t.push(`   ${d}`)
  })
  t.push('', `Subtotal estimado dos produtos: ${money(subtotal(lines))}`)
  if (lines.some(isCustom)) t.push('Há item sob consulta, fora do subtotal.')
  if (prefs.mode === 'entrega') t.push(`Entrega${prefs.area.trim() ? ` em ${prefs.area.trim()}` : ''} (taxa a confirmar conforme endereço)`)
  if (prefs.mode === 'retirada') t.push('Retirada na loja')
  if (prefs.date) t.push(`Data desejada: ${dateBR(prefs.date)}`)
  if (prefs.giftMessage.trim()) t.push(`Mensagem do presente: "${prefs.giftMessage.trim()}"`)
  if (prefs.payment) t.push(`Preferência de pagamento: ${prefs.payment}`)
  if (prefs.notes.trim()) t.push(`Observações: ${prefs.notes.trim()}`)
  if (needsAdult(lines) && adultConfirmed) t.push('Declaro ter 18 anos ou mais (pedido com bebida alcoólica).')
  t.push('', 'Podem confirmar disponibilidade, valores e prazo?')
  return plain(t.join('\n'))
}

export interface CorporateForm { occasion: string; need: string; qty: string; date: string }
export function corporateMessage(f: CorporateForm) {
  const t = ['Olá, My Dear! Gostaria de conversar sobre uma parceria corporativa.']
  if (f.occasion) t.push(`Ocasião: ${f.occasion}`)
  if (f.need.trim()) t.push(`Necessidade: ${f.need.trim()}`)
  if (f.qty.trim()) t.push(`Quantidade aproximada: ${f.qty.trim()}`)
  if (f.date) t.push(`Data: ${dateBR(f.date)}`)
  return plain(t.join('\n'))
}
