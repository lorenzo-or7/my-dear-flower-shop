import { useState, type CSSProperties } from 'react'
import { productById, type ExtraId } from '../data/catalog'
import { images } from '../data/images.gen'
import { pieceFor, spots } from '../data/scene'
import { countExtra } from '../lib/cart'
import { Img, Waves } from './ui'

const css = (o: Record<string, string | number>) => o as CSSProperties

export interface SceneProps { productId: string; variantId: string; extras: ExtraId[]; message?: string; keychainName?: string; qty?: number }

/** Bancada: as peças são recortes das fotos da loja, dispostos em camadas. Só ilustra a seleção. */
export function Scene({ productId, variantId, extras, message = '', keychainName = '', qty = 1 }: SceneProps) {
  const p = productById.get(productId)
  const piece = pieceFor(p, variantId)
  // Guarda a peça anterior para ela sair enquanto a nova chega
  const [seen, setSeen] = useState({ now: piece, old: undefined as typeof piece })
  if (seen.now?.img !== piece?.img) setSeen({ now: piece, old: seen.now })

  const ids = [...new Set(extras)].filter((id) => spots[id])
  const row = (side: 'l' | 'r', back: boolean) => (
    <div className={`sc-row ${side} ${back ? 'back' : 'front'}`}>
      {ids.filter((id) => spots[id]!.side === side && !!spots[id]!.back === back).map((id) => {
        const s = spots[id]!, n = countExtra(extras, id), i = images[s.img]
        return (
          <span key={id} className="sc-item" style={css({ '--w': s.w, aspectRatio: `${i.w} / ${i.h}` })}>
            {n > 1 && <Img name={s.img} alt="" className="dupla" sizes="200px" />}
            <Img name={s.img} alt="" sizes="200px" />
            {n > 1 && <b>{n}×</b>}
          </span>
        )
      })}
    </div>
  )
  const open = !piece || !!piece.pocket
  const draw = (x: NonNullable<typeof piece>, cls: string) => (
    <div key={x.img + cls} className={`sc-piece ${cls}`} data-pocket={!!x.pocket} style={css({ '--w': x.w, '--sink': x.sink ?? 0, '--sl': `${x.base?.[0] ?? 12}%`, '--sr': `${x.base?.[1] ?? 6}%` })}>
      <Img name={x.img} alt="" sizes="(min-width: 1000px) 32vw, 60vw" />
    </div>
  )
  return (
    <div className="scene" aria-hidden="true">
      <div className="sc-stage">
        <div className="sc-sheet" />
        {row('l', true)}{row('r', true)}
        <div className="sc-env back" data-on={open}><i /></div>
        {seen.old && draw(seen.old, 'sai')}
        {piece && draw(piece, 'entra')}
        <div className="sc-env front" data-on={open}><i /><i /></div>
        {row('l', false)}{row('r', false)}
        {keychainName.trim() && extras.includes('alcas-chaveiro') && <span className="sc-tag" key="tag">{keychainName.trim()}</span>}
        <div className="sc-note" data-low={!open} data-on={!!message.trim()} data-long={message.length > 90}>
          <Waves />
          <p>{message.trim() || ''}</p>
        </div>
        {qty > 1 && piece && <span className="sc-qty">{qty} unidades</span>}
      </div>
    </div>
  )
}
