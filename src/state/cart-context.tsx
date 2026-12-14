import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import type { ExtraId } from '../data/catalog'
import { addLine, clampQty, deserialize, replaceLine, serialize, STORAGE_KEY, type Line } from '../lib/cart'
import { emptyPrefs, type OrderPrefs } from '../lib/order'

export interface GiftDraft {
  /** Preenchido quando o rascunho edita um item que já está no carrinho */
  uid: string
  step: 1 | 2 | 3
  productId: string
  variantId: string
  extras: ExtraId[]
  choice: string
  tones: string
  message: string
  keychainName: string
  idea: string
  wantsPhotoRef: boolean
  qty: number
}
export const emptyGift: GiftDraft = {
  uid: '', step: 1, productId: '', variantId: '', extras: [], choice: '', tones: '', message: '', keychainName: '', idea: '', wantsPhotoRef: false, qty: 1,
}

interface Cart {
  lines: Line[]
  add: (l: Line) => void
  replace: (l: Line) => void
  setQty: (uid: string, qty: number) => void
  remove: (uid: string) => void
  drawer: boolean
  setDrawer: (open: boolean) => void
  prefs: OrderPrefs
  setPrefs: (p: Partial<OrderPrefs>) => void
  adult: boolean
  setAdult: (v: boolean) => void
  gift: GiftDraft
  setGift: (g: Partial<GiftDraft>) => void
  announce: (msg: string) => void
  message: string
}
const Ctx = createContext<Cart | null>(null)

const load = () => {
  try {
    return deserialize(localStorage.getItem(STORAGE_KEY))
  } catch {
    return []
  }
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [lines, setLines] = useState<Line[]>(load)
  const [drawer, setDrawer] = useState(false)
  const [prefs, setPrefsState] = useState(emptyPrefs)
  const [adult, setAdult] = useState(false)
  const [gift, setGiftState] = useState(emptyGift)
  const [message, setMessage] = useState('')

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, serialize(lines))
    } catch {
      /* navegação privada: o carrinho segue valendo na sessão */
    }
  }, [lines])

  const announce = useCallback((msg: string) => {
    setMessage('')
    requestAnimationFrame(() => setMessage(msg))
  }, [])

  const value = useMemo<Cart>(() => ({
    lines, drawer, setDrawer, prefs, adult, setAdult, gift, announce, message,
    add: (l) => setLines((s) => addLine(s, l)),
    replace: (l) => setLines((s) => replaceLine(s, l)),
    setQty: (uid, qty) => setLines((s) => s.map((l) => (l.uid === uid ? { ...l, qty: clampQty(qty) } : l))),
    remove: (uid) => setLines((s) => s.filter((l) => l.uid !== uid)),
    setPrefs: (p) => setPrefsState((s) => ({ ...s, ...p })),
    setGift: (g) => setGiftState((s) => ({ ...s, ...g })),
  }), [lines, drawer, prefs, adult, gift, announce, message])

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}
export function useCart() {
  const c = useContext(Ctx)
  if (!c) throw new Error('useCart fora do CartProvider')
  return c
}
export const newUid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7)
