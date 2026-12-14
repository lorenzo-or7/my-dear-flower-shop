import type { ImageKey } from './images.gen'

// Fonte única dos dados comerciais. Valores em centavos, conforme o catálogo enviado
// pela loja: referência ainda sujeita à validação da empresa.

export type CategoryId = 'buques' | 'arranjos' | 'conjuntos' | 'desidratadas' | 'complementos'

export interface Shot { img: ImageKey; alt: string }
export interface Variant { id: string; name: string; price: number; size?: string; shot?: Shot }
export interface Product {
  id: string
  name: string
  categories: CategoryId[]
  short: string
  description: string
  variantLabel?: string
  variants: Variant[]
  size?: string
  shots: Shot[]
  /** Foto geral do produto, quando as variantes têm fotos próprias */
  cover?: Shot
  includes?: string[]
  /** Escolha sem custo, confirmada pela loja */
  choice?: { label: string; options: string[] }
  notes: string[]
  extras: ExtraId[]
  /** Flores frescas: aceita preferência de tons */
  fresh?: boolean
  noteLabel?: string
  keywords: string
}

export const categories: { id: 'todos' | CategoryId; name: string }[] = [
  { id: 'todos', name: 'Todos' },
  { id: 'buques', name: 'Buquês' },
  { id: 'arranjos', name: 'Arranjos especiais' },
  { id: 'conjuntos', name: 'Conjuntos' },
  { id: 'desidratadas', name: 'Flores desidratadas' },
  { id: 'complementos', name: 'Complementos' },
]

export type ExtraId =
  | 'ursinho-pequeno' | 'ursinho-grande' | 'beneditos-2' | 'macarons-4' | 'macarons-2' | 'chandon-baby' | 'sacola' | 'alcas-chaveiro'
  | 'cartao-postal' | 'vela-pequena-quadrada' | 'vela-pequena-redonda' | 'vela-media-redonda' | 'vela-grande-quadrada' | 'vela-grande-redonda'

export type ExtraGroup = 'Doces' | 'Pelúcias' | 'Cartão e velas' | 'Para brindar' | 'Embalagem'
export interface Extra { id: ExtraId; name: string; detail?: string; price: number; group: ExtraGroup; adult?: boolean; keychain?: boolean }

const VELAS: Variant[] = [
  { id: 'pequena-quadrada', name: 'Pequena quadrada', price: 4900, size: '6 × 4 cm' },
  { id: 'pequena-redonda', name: 'Pequena redonda', price: 4900, size: '2,5 × 6 cm' },
  { id: 'media-redonda', name: 'Média redonda', price: 8500, size: '5 × 6 cm' },
  { id: 'grande-quadrada', name: 'Grande quadrada', price: 12500, size: '8 × 6 cm' },
  { id: 'grande-redonda', name: 'Grande redonda', price: 12500, size: '9 × 6 cm' },
]

export const extras: Extra[] = [
  { id: 'alcas-chaveiro', name: 'Alças coloridas e chaveiro com nome', detail: 'Exclusivo da Dear Bag', price: 750, group: 'Embalagem', keychain: true },
  { id: 'sacola', name: 'Sacola de presente', price: 600, group: 'Embalagem' },
  { id: 'macarons-2', name: 'Caixa com 2 macarons', price: 2800, group: 'Doces' },
  { id: 'macarons-4', name: 'Caixa com 4 macarons', price: 4200, group: 'Doces' },
  { id: 'beneditos-2', name: 'Caixa com 2 Beneditos', price: 4200, group: 'Doces' },
  { id: 'ursinho-pequeno', name: 'Mini ursinho pequeno', detail: 'Sem roupinha', price: 1500, group: 'Pelúcias' },
  { id: 'ursinho-grande', name: 'Mini ursinho grande', detail: 'Com roupinha', price: 2200, group: 'Pelúcias' },
  { id: 'cartao-postal', name: 'Cartão postal', detail: 'Com flores desidratadas', price: 3300, group: 'Cartão e velas' },
  ...VELAS.map((v): Extra => ({
    id: `vela-${v.id}` as ExtraId, name: `Vela ${v.name.toLowerCase()}`, detail: v.size, price: v.price, group: 'Cartão e velas',
  })),
  { id: 'chandon-baby', name: 'Chandon Baby', detail: 'Bebida alcoólica, só para maiores de 18', price: 4500, group: 'Para brindar', adult: true },
]
export const extraById = new Map(extras.map((e) => [e.id, e]))

/** Tudo o que pode acompanhar um arranjo; as alças com chaveiro são só da Dear Bag */
export const commonExtras: ExtraId[] = extras.filter((e) => !e.keychain).map((e) => e.id)

const REFERENCIA = 'Imagem de referência, ilustrativa. Cada arranjo é único.'
const FLORES = 'Flores e cores seguem a estação e a disponibilidade do dia.'

export const products: Product[] = [
  {
    id: 'hand-tied', name: 'Hand Tied', categories: ['buques'], fresh: true,
    short: 'O buquê característico da casa.',
    description: 'O buquê característico da My Dear: leve, delicado e cheio de vida. Escolha o tamanho e o ateliê combina as flores do dia.',
    variantLabel: 'Tamanho',
    variants: [
      { id: 'mini', name: 'Mini', price: 13700, size: '35 × 23 cm (A×L)', shot: { img: 'hand-tied-mini', alt: 'Buquê Hand Tied Mini com flores pink, rosa e brancas em papel rosado' } },
      { id: 'pequeno', name: 'Pequeno', price: 24000, size: '45 × 30 cm (A×L)', shot: { img: 'hand-tied-pequeno', alt: 'Buquê Hand Tied Pequeno em tons de rosa, branco e lilás' } },
      { id: 'medio', name: 'Médio', price: 36500, size: '45 × 40 cm (A×L)', shot: { img: 'hand-tied-medio', alt: 'Buquê Hand Tied Médio em tons de laranja e rosa' } },
      { id: 'grande', name: 'Grande', price: 53500, size: '50 × 50 cm (A×L)', shot: { img: 'hand-tied-grande', alt: 'Buquê Hand Tied Grande em tons de vermelho e rosa' } },
      { id: 'enorme', name: 'Enorme', price: 67500, size: '55 × 60 cm (A×L)', shot: { img: 'hand-tied-enorme', alt: 'Buquê Hand Tied Enorme com flores laranja, rosa e verdes' } },
    ],
    cover: { img: 'hand-tied', alt: 'Buquê Hand Tied com rosas laranja, cravos e alstroemérias em papel rosa e fita My dear' },
    shots: [], notes: [FLORES, 'A primeira imagem é uma referência ilustrativa, sem indicar um tamanho.', 'Medidas aproximadas. As fotos não estão em escala entre si.'], extras: commonExtras,
    keywords: 'buque flores rosas aniversario carinho agradecimento',
  },
  {
    id: 'jornal-my-dear', name: 'Jornal My Dear', categories: ['buques'], fresh: true,
    short: 'Flores embrulhadas em boas notícias.',
    description: 'Um buquê com as flores do dia, envolto em um jornal de boas notícias e mensagens de afeto.',
    variants: [{ id: 'unico', name: 'Tamanho único', price: 22500 }], size: '30 × 55 cm (L×A)',
    shots: [
      { img: 'jornal-my-dear', alt: 'Três buquês embrulhados no jornal My Dear, nos braços de uma pessoa' },
      { img: 'jornal-detalhe', alt: 'Jornal My Dear aberto, com a manchete There is good news e flores por trás' },
    ],
    notes: [FLORES, REFERENCIA], extras: commonExtras, keywords: 'buque noticia news papel mensagem carinho',
  },
  {
    id: 'dear-letter', name: 'Dear Letter', categories: ['arranjos'], fresh: true,
    short: 'Uma carta feita de flores.',
    description: 'Uma carta de flores: a caixa é o envelope. Materializa o propósito da My Dear, que é levar boas novas.',
    variants: [{ id: 'unico', name: 'Tamanho único', price: 24000 }], size: 'Caixa 20 × 26,5 × 7 cm (C×A×L)',
    shots: [
      { img: 'dear-letter', alt: 'Dear Letter: caixa em formato de envelope com rosas vermelhas, cravos e flores brancas' },
      { img: 'dear-letter-variacao', alt: 'Dear Letter com flores rosa e brancas, segurada com as duas mãos' },
    ],
    notes: [FLORES, REFERENCIA, 'Consulte as flores e cores disponíveis.'], extras: commonExtras, keywords: 'carta envelope caixa rosas amor',
  },
  {
    id: 'dear-bag', name: 'Dear Bag', categories: ['arranjos'], fresh: true,
    short: 'Bolsa de flores, com ou sem macarons.',
    description: 'Bolsa floral delicada, com tampa em acetato. Na versão com macarons, os sabores são chocolate ao leite e baunilha.',
    variantLabel: 'Versão',
    variants: [
      { id: 'sem-macarons', name: 'Sem macarons', price: 18500, shot: { img: 'dear-bag-sem-macarons', alt: 'Dear Bag sem macarons, com flores lilás, pink e rosas brancas' } },
      { id: 'com-macarons', name: 'Com macarons', price: 20500, shot: { img: 'dear-bag-com-macarons', alt: 'Dear Bag com flores coloridas e macarons ao lado' } },
    ],
    size: 'Caixa 21 × 13 × 10,5 cm (C×A×L)',
    shots: [{ img: 'dear-bag-personalizacao', alt: 'Duas Dear Bags com alças coloridas, verde e rosa' }],
    notes: [FLORES, REFERENCIA, 'Consulte as flores e cores disponíveis.'], extras: ['alcas-chaveiro', ...commonExtras],
    keywords: 'bolsa caixa doce macaron chaveiro nome aniversario',
  },
  {
    id: 'flower-glass', name: 'Flower Glass', categories: ['arranjos'], fresh: true,
    short: 'Vaso de vidro em embalagem especial.',
    description: 'Arranjo de flores em vaso de vidro, entregue em embalagem especial.',
    variants: [{ id: 'unico', name: 'Tamanho único', price: 31500 }], size: 'Arranjo 30 × 20 × 20 cm (A×C×L)',
    shots: [
      { img: 'flower-glass', alt: 'Flower Glass, arranjo em vaso de vidro, ao lado da embalagem transparente com laço' },
      { img: 'flower-glass-variacao', alt: 'Flower Glass dentro da embalagem transparente com laços' },
    ],
    notes: [FLORES, REFERENCIA, 'Consulte as flores e cores disponíveis.'], extras: commonExtras, keywords: 'vaso vidro mesa casa',
  },
  {
    id: 'conjunto-01', name: 'Conjunto 01', categories: ['conjuntos'], fresh: true,
    short: 'Mini Hand Tied, vela e cartão postal.',
    description: 'Um Mini Hand Tied acompanhado de vela pequena e cartão postal com flores desidratadas.',
    variants: [{ id: 'unico', name: 'Conjunto', price: 21800 }],
    includes: ['1 Mini Hand Tied', '1 vela pequena', '1 cartão postal com flores desidratadas'],
    choice: { label: 'Formato da vela', options: ['A loja escolhe', 'Redonda', 'Quadrada'] },
    shots: [{ img: 'conjunto-01', alt: 'Conjunto 01: buquê mini na sacola, vela embalada e cartão postal' }],
    notes: [FLORES], extras: commonExtras, noteLabel: 'Frase desejada para o cartão', keywords: 'kit buque vela cartao presente',
  },
  {
    id: 'conjunto-02', name: 'Conjunto 02', categories: ['conjuntos'], fresh: true,
    short: 'Mini Hand Tied, vela e macarons.',
    description: 'Um Mini Hand Tied acompanhado de vela pequena e uma caixa com dois macarons.',
    variants: [{ id: 'unico', name: 'Conjunto', price: 21300 }],
    includes: ['1 Mini Hand Tied', '1 vela pequena', '1 caixa com 2 macarons'],
    choice: { label: 'Formato da vela', options: ['A loja escolhe', 'Redonda', 'Quadrada'] },
    shots: [{ img: 'conjunto-02', alt: 'Conjunto 02: buquê mini na sacola, vela embalada e caixa com dois macarons' }],
    notes: [FLORES], extras: commonExtras, keywords: 'kit buque vela doce macaron presente',
  },
  {
    id: 'conjunto-03', name: 'Conjunto 03', categories: ['conjuntos', 'desidratadas'],
    short: 'Mini buquê desidratado e vela.',
    description: 'Um mini buquê de flores desidratadas acompanhado de vela pequena, redonda ou quadrada.',
    variants: [{ id: 'unico', name: 'Conjunto', price: 10300 }], size: 'Mini buquê aprox. 20 × 15 cm (A×L)',
    includes: ['1 mini buquê de flores desidratadas', '1 vela pequena, redonda ou quadrada'],
    choice: { label: 'Formato da vela', options: ['Redonda', 'Quadrada'] },
    shots: [{ img: 'conjunto-03', alt: 'Conjunto 03: mini buquê de flores desidratadas e vela embalada' }],
    notes: ['Cores e espécies conforme disponibilidade.'], extras: commonExtras, keywords: 'kit seco desidratado vela presente',
  },
  {
    id: 'conjunto-04', name: 'Conjunto 04', categories: ['conjuntos', 'desidratadas'],
    short: 'Mini buquê desidratado e macarons.',
    description: 'Um mini buquê de flores desidratadas acompanhado de uma caixa com dois macarons.',
    variants: [{ id: 'unico', name: 'Conjunto', price: 8800 }], size: 'Mini buquê aprox. 20 × 15 cm (A×L)',
    includes: ['1 mini buquê de flores desidratadas', '1 caixa com 2 macarons'],
    shots: [{ img: 'conjunto-04', alt: 'Conjunto 04: mini buquê de flores desidratadas e caixa com dois macarons' }],
    notes: ['Cores e espécies conforme disponibilidade.'], extras: commonExtras, keywords: 'kit seco desidratado doce macaron presente',
  },
  {
    id: 'cartao-postal', name: 'Cartão postal', categories: ['desidratadas', 'complementos'],
    short: 'Com flores desidratadas.',
    description: 'Cartão com flores desidratadas, que duram mais de um ano segundo o catálogo da loja. Há diversas frases disponíveis: conte o que gostaria de dizer e a loja confirma as opções.',
    variants: [{ id: 'unico', name: 'Cartão', price: 3300 }], size: 'Caixa 21 × 15 × 2,5 cm (C×L×A)',
    shots: [{ img: 'cartao-postal', alt: 'Cartões postais com flores desidratadas em uma cesta de palha' }],
    notes: [REFERENCIA, 'Frases a confirmar com a loja.'], extras: ['sacola'], noteLabel: 'Frase ou mensagem desejada', keywords: 'postal mensagem seco agradecimento',
  },
  {
    id: 'velas', name: 'Velas artesanais', categories: ['complementos'],
    short: 'Cera vegetal, óleos essenciais e flores.',
    description: 'Velas de cera vegetal com óleos essenciais, decoradas com flores desidratadas. Podem ir sozinhas ou acompanhar um arranjo.',
    variantLabel: 'Formato', variants: VELAS,
    shots: [{ img: 'velas-artesanais', alt: 'Velas artesanais de formatos variados, decoradas com flores desidratadas' }],
    notes: ['A foto mostra formatos variados, não cada opção individualmente.', 'Dúvidas sobre aromas e cuidados de uso: pergunte à loja.'], extras: ['sacola'], keywords: 'vela aroma casa decoracao',
  },
  {
    id: 'mimos', name: 'Mimos para acompanhar', categories: ['complementos'],
    short: 'Ursinhos, doces, Chandon Baby e sacola.',
    description: 'Pequenos extras que entram no arranjo ou seguem junto com outros presentes do catálogo.',
    variantLabel: 'Mimo',
    variants: [
      { id: 'macarons-2', name: 'Caixa com 2 macarons', price: 2800 },
      { id: 'macarons-4', name: 'Caixa com 4 macarons', price: 4200 },
      { id: 'beneditos-2', name: 'Caixa com 2 Beneditos', price: 4200 },
      { id: 'ursinho-pequeno', name: 'Mini ursinho pequeno, sem roupinha', price: 1500 },
      { id: 'ursinho-grande', name: 'Mini ursinho grande, com roupinha', price: 2200 },
      { id: 'chandon-baby', name: 'Chandon Baby', price: 4500 },
      { id: 'sacola', name: 'Sacola de presente', price: 600 },
    ],
    shots: [
      { img: 'ursinhos', alt: 'Ursinhos de pelúcia pequenos e grandes, com e sem roupinha' },
      { img: 'doces-e-bebida', alt: 'Caixas de macarons, caixa de Beneditos e garrafa de Chandon Baby' },
      { img: 'sacola-presente', alt: 'Sacola de presente My Dear com alças marrons' },
    ],
    notes: ['Fotos coletivas: mostram o conjunto de opções, não um item específico.', 'Seguem junto com um arranjo ou outro presente do catálogo.'], extras: [], keywords: 'ursinho pelucia doce macaron benedito chandon sacola adicional',
  },
]

export const productById = new Map(products.map((p) => [p.id, p]))
export const getVariant = (p: Product, id?: string | null) => p.variants.find((v) => v.id === id) ?? p.variants[0]
export const minPrice = (p: Product) => Math.min(...p.variants.map((v) => v.price))
export const hasRange = (p: Product) => p.variants.some((v) => v.price !== p.variants[0].price)
export const coverShot = (p: Product): Shot => p.cover ?? p.variants[0].shot ?? p.shots[0]
/** Galeria: foto geral, se houver, e a foto da variante escolhida */
export const gallery = (p: Product, v: Variant): Shot[] => [p.cover, v.shot, ...p.shots].filter((s) => !!s)
/** Foto do item escolhido, para carrinho e revisão */
export const variantShot = (p: Product, v: Variant): Shot => v.shot ?? p.shots[0] ?? coverShot(p)
export const isAdult = (productId: string, variantId: string, extraIds: ExtraId[]) =>
  (productId === 'mimos' && variantId === 'chandon-baby') || extraIds.some((id) => extraById.get(id)?.adult)

export const priceBands = [
  { id: 'todas', name: 'Qualquer valor', min: 0, max: Infinity },
  { id: 'ate-100', name: 'Até R$ 100', min: 0, max: 10000 },
  { id: '100-250', name: 'De R$ 100 a R$ 250', min: 10000, max: 25000 },
  { id: '250-400', name: 'De R$ 250 a R$ 400', min: 25000, max: 40000 },
  { id: 'mais-400', name: 'Acima de R$ 400', min: 40001, max: Infinity },
]

const fold = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
export interface Filter { category: string; query: string; band: string }
export function filterProducts({ category, query, band }: Filter, list = products) {
  const b = priceBands.find((x) => x.id === band) ?? priceBands[0]
  const terms = fold(query).split(/\s+/).filter(Boolean)
  return list.filter((p) => {
    if (category !== 'todos' && !p.categories.includes(category as CategoryId)) return false
    if (!p.variants.some((v) => v.price >= b.min && v.price <= b.max)) return false
    const hay = fold([p.name, p.short, p.description, p.keywords, ...p.variants.map((v) => v.name)].join(' '))
    return terms.every((t) => hay.includes(t))
  })
}
