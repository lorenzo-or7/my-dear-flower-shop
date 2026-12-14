import { describe, expect, it } from 'vitest'
import { coverShot, filterProducts, gallery, getVariant, productById, products } from '../src/data/catalog'
import { waLink } from '../src/data/store'
import { addLine, countExtra, CUSTOM_ID, deserialize, lineTotal, needsAdult, replaceLine, serialize, setExtra, subtotal, unitPrice, type Line } from '../src/lib/cart'
import { money, plain } from '../src/lib/format'
import { storeStatus, todayISO } from '../src/lib/hours'
import { corporateMessage, describeLine, emptyPrefs, orderMessage } from '../src/lib/order'

const L = (p: Partial<Line>): Line => ({ uid: Math.random().toString(), productId: 'hand-tied', variantId: 'mini', qty: 1, extras: [], ...p })
const price = (id: string, v = 'unico') => productById.get(id)!.variants.find((x) => x.id === v)!.price

describe('catálogo confere com o briefing', () => {
  it.each([
    ['hand-tied', 'mini', 13700, '35 × 23'], ['hand-tied', 'pequeno', 24000, '45 × 30'], ['hand-tied', 'medio', 36500, '45 × 40'],
    ['hand-tied', 'grande', 53500, '50 × 50'], ['hand-tied', 'enorme', 67500, '55 × 60'],
    ['jornal-my-dear', 'unico', 22500, '30 × 55'], ['dear-letter', 'unico', 24000, '20 × 26,5 × 7'],
    ['dear-bag', 'sem-macarons', 18500, '21 × 13 × 10,5'], ['dear-bag', 'com-macarons', 20500, '21 × 13 × 10,5'],
    ['flower-glass', 'unico', 31500, '30 × 20 × 20'], ['cartao-postal', 'unico', 3300, '21 × 15 × 2,5'],
    ['velas', 'pequena-quadrada', 4900, '6 × 4'], ['velas', 'pequena-redonda', 4900, '2,5 × 6'], ['velas', 'media-redonda', 8500, '5 × 6'],
    ['velas', 'grande-quadrada', 12500, '8 × 6'], ['velas', 'grande-redonda', 12500, '9 × 6'],
  ])('%s %s', (id, v, cents, size) => {
    expect(price(id, v)).toBe(cents)
    const p = productById.get(id)!
    expect(getVariant(p, v).size ?? p.size).toContain(size)
  })
  it('conjuntos têm preço fechado, não a soma dos componentes', () => {
    expect([1, 2, 3, 4].map((n) => price(`conjunto-0${n}`))).toEqual([21800, 21300, 10300, 8800])
    expect(price('conjunto-01')).not.toBe(13700 + 4900 + 3300)
  })
  it('não existe vela média quadrada', () => expect(productById.get('velas')!.variants.some((v) => v.id === 'media-quadrada')).toBe(false))
  it('foto principal acompanha a variante', () => {
    const p = productById.get('hand-tied')!
    // V3: a imagem geral abre a ficha; a foto real de cada tamanho vem logo depois
    for (const v of p.variants) expect(gallery(p, v).slice(0, 2).map((s) => s.img)).toEqual(['hand-tied', `hand-tied-${v.id}`])
    const bag = productById.get('dear-bag')!
    expect(gallery(bag, getVariant(bag, 'com-macarons'))[0].img).toBe('dear-bag-com-macarons')
    for (const x of products) expect(coverShot(x)).toBeTruthy()
  })
  it('chaveiro só na Dear Bag', () => {
    expect(products.filter((p) => p.extras.includes('alcas-chaveiro')).map((p) => p.id)).toEqual(['dear-bag'])
  })
})

describe('carrinho', () => {
  it('soma adicionais por unidade', () => {
    const l = L({ productId: 'dear-bag', variantId: 'com-macarons', qty: 3, extras: ['alcas-chaveiro', 'sacola'] })
    expect(unitPrice(l)).toBe(20500 + 750 + 600)
    expect(lineTotal(l)).toBe(65550)
    expect(plain(money(lineTotal(l)))).toBe('R$ 655,50')
  })
  it('sob medida não vale R$ 0 na mensagem', () => {
    const l = L({ productId: CUSTOM_ID, variantId: '', idea: 'Mesa baixa', extras: ['vela-media-redonda'] })
    const lines = [l, L({ variantId: 'pequeno' })]
    expect(subtotal(lines)).toBe(8500 + 24000)
    const m = orderMessage([L({ productId: CUSTOM_ID, variantId: '' })], emptyPrefs, false)
    expect(m).toContain('Presente sob medida: sob consulta')
    expect(m).toContain('fora do subtotal')
  })
  it('agrupa idênticos, separa diferentes', () => {
    let c = addLine([], L({}))
    c = addLine(c, L({ qty: 2 }))
    expect(c).toHaveLength(1)
    expect(c[0].qty).toBe(3)
    c = addLine(c, L({ keychainName: 'Ana', productId: 'dear-bag', variantId: 'sem-macarons', extras: ['alcas-chaveiro'] }))
    c = addLine(c, L({ keychainName: 'Bia', productId: 'dear-bag', variantId: 'sem-macarons', extras: ['alcas-chaveiro'] }))
    expect(c).toHaveLength(3)
  })
  it('edita no lugar', () => {
    const a = L({})
    expect(replaceLine([a], { ...a, variantId: 'enorme' })[0].variantId).toBe('enorme')
  })
  it('persiste só dados não pessoais', () => {
    const raw = serialize([L({ message: 'Te amo', keychainName: 'Ana', tones: 'azul', idea: 'x' })])
    expect(raw).not.toMatch(/Te amo|Ana|azul|idea/)
    expect(deserialize(raw)).toHaveLength(1)
  })
  it('descarta armazenamento corrompido, antigo ou adulterado', () => {
    expect(deserialize('{oops')).toEqual([])
    expect(deserialize('{"v":0,"lines":[]}')).toEqual([])
    const bad = JSON.stringify({ v: 1, lines: [
      { uid: 'a', productId: 'nao-existe', variantId: 'x', qty: 1, extras: [] },
      { uid: 'b', productId: 'hand-tied', variantId: 'mini', qty: -2, extras: [] },
      { uid: 'c', productId: 'hand-tied', variantId: 'mini', qty: 1, extras: ['alcas-chaveiro', 'sacola', 'sacola', 'inexistente'] },
    ] })
    expect(deserialize(bad)).toMatchObject([{ uid: 'c', extras: ['sacola', 'sacola'] }])
  })
  it('bebida pede maioridade como adicional ou item', () => {
    expect(needsAdult([L({ extras: ['chandon-baby'] })])).toBe(true)
    expect(needsAdult([L({ productId: 'mimos', variantId: 'chandon-baby' })])).toBe(true)
    expect(needsAdult([L({ extras: ['sacola'] })])).toBe(false)
  })
})

describe('mensagem do WhatsApp', () => {
  it('traz tudo e sobrevive à codificação', () => {
    const lines = [L({ productId: 'dear-bag', variantId: 'com-macarons', qty: 2, extras: ['alcas-chaveiro'], keychainName: 'Zoé & Cia', message: 'Parabéns! 100% amor #1' })]
    const m = orderMessage(lines, { ...emptyPrefs, mode: 'entrega', area: 'Batel', date: '2026-12-24', payment: 'PIX' }, false)
    for (const s of ['2x Dear Bag (Com macarons): R$ 425,00', '("Zoé & Cia"): R$ 7,50 por unidade', 'Entrega em Batel (taxa a confirmar', '24/12/2026', 'PIX', 'R$ 425,00']) expect(m).toContain(s)
    const u = new URL(waLink(m))
    expect(u.origin + u.pathname).toBe('https://wa.me/5541998920050')
    expect(u.searchParams.get('text')).toBe(m)
    expect(u.hash).toBe('')
  })
  it('corporativo inclui só o preenchido', () => {
    expect(corporateMessage({ occasion: '', need: '', qty: '40', date: '' })).toMatch(/parceria[\s\S]*Quantidade aproximada: 40$/)
  })
})

describe('busca e filtros', () => {
  const f = (o: object) => filterProducts({ category: 'todos', query: '', band: 'todas', ...o }).map((p) => p.id)
  it('ignora acento e caixa', () => expect(f({ query: 'BUQUE desidratadas' })).toEqual(['conjunto-01', 'conjunto-03', 'conjunto-04']))
  it('categoria', () => expect(f({ category: 'desidratadas' })).toEqual(['conjunto-03', 'conjunto-04', 'cartao-postal']))
  it('faixa de preço olha todas as variantes', () => {
    expect(f({ band: 'mais-400' })).toEqual(['hand-tied'])
    expect(f({ band: 'ate-100' })).toEqual(['conjunto-04', 'cartao-postal', 'velas', 'mimos'])
  })
  it('vazio', () => expect(f({ query: 'geladeira' })).toEqual([]))
})

describe('horário em Curitiba (UTC-3)', () => {
  const at = (iso: string) => storeStatus(new Date(iso))
  it('quarta às 10h', () => expect(at('2026-12-09T13:00:00Z')).toMatchObject({ open: true, label: 'Aberta agora, até 18h' }))
  it('quinta fecha 17h', () => expect(at('2026-12-10T20:00:00Z')).toMatchObject({ open: false, label: 'Fechada agora. Abre amanhã às 10h' }))
  it('sábado à tarde aponta segunda', () => expect(at('2026-12-12T17:00:00Z').label).toBe('Fechada agora. Abre segunda às 9h30'))
  it('domingo aponta amanhã', () => expect(at('2026-12-13T15:00:00Z').label).toBe('Fechada agora. Abre amanhã às 9h30'))
  it('antes de abrir', () => expect(at('2026-12-11T12:30:00Z').label).toBe('Fechada agora. Abre hoje às 10h'))
  it('virada do dia em UTC', () => expect(todayISO(new Date('2026-12-12T02:00:00Z'))).toBe('2026-12-11'))
})

describe('quantidade de complementos', () => {
  it('soma, descreve e preserva repetidos', () => {
    const l = L({ productId: 'hand-tied', variantId: 'mini', extras: setExtra(setExtra([], 'vela-media-redonda', 2), 'ursinho-pequeno', 1) })
    expect(unitPrice(l)).toBe(13700 + 2 * 8500 + 1500)
    expect(describeLine(l).map((s) => s.replace(/\u00a0/g, ' '))).toContain('+ 2x Vela média redonda: R$ 170,00')
    expect(deserialize(serialize([l]))[0].extras.filter((x) => x === 'vela-media-redonda')).toHaveLength(2)
  })
  it('tira, limita e mantém as alças em uma por bolsa', () => {
    expect(setExtra(['sacola', 'sacola'], 'sacola', 0)).toEqual([])
    expect(countExtra(setExtra([], 'sacola', 500), 'sacola')).toBe(12)
    expect(countExtra(setExtra([], 'alcas-chaveiro', 3), 'alcas-chaveiro')).toBe(1)
  })
})
