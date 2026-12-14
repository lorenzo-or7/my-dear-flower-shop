import { productById, getVariant, variantShot } from '../data/catalog'
import { extraImg } from '../data/scene'
import { isCustom, lineTitle, subtotal, type Line } from '../lib/cart'
import { money } from '../lib/format'
import { describeLine, linePriceLabel } from '../lib/order'
import { Link, navigate } from '../lib/router'
import { emptyGift, useCart } from '../state/cart-context'
import { Icon, Img, Qty, Sheet } from './ui'

export function CartLines() {
  const { lines, setQty, remove, announce, setGift } = useCart()
  const edit = (l: Line) => {
    if (isCustom(l)) {
      setGift({ ...emptyGift, ...l, choice: '', tones: l.tones ?? '', message: l.message ?? '', keychainName: '', idea: l.idea ?? '', wantsPhotoRef: !!l.wantsPhotoRef, step: 2 })
      navigate('/monte')
    } else navigate(`/produto/${l.productId}?editar=${l.uid}`)
  }
  return (
    <ul className="lines">
      {lines.map((l) => {
        const p = productById.get(l.productId)
        const { name, variant } = lineTitle(l)
        return (
          <li key={l.uid}>
            <div className="line-img">{p ? <Img name={(p.id === 'mimos' && extraImg(l.variantId)) || variantShot(p, getVariant(p, l.variantId)).img} alt="" sizes="100px" /> : <Img name="logo-selo" alt="" sizes="60px" className="fit" />}</div>
            <div className="line-main">
              <p className="line-name">{name}{variant && <span> {variant}</span>}</p>
              <ul className="line-desc">{describeLine(l).map((d) => <li key={d}>{d}</li>)}</ul>
              <div className="line-act">
                <Qty value={l.qty} onChange={(n) => { setQty(l.uid, n); announce(`${name}: quantidade ${n}`) }} label={`Quantidade de ${name}`} />
                <button type="button" className="link" onClick={() => edit(l)} aria-label={`Editar ${name}`}>Editar</button>
                <button type="button" className="link" onClick={() => { remove(l.uid); announce(`${name} removido do carrinho`) }} aria-label={`Remover ${name}`}>Remover</button>
              </div>
            </div>
            <p className="line-price">{linePriceLabel(l)}</p>
          </li>
        )
      })}
    </ul>
  )
}

export function Subtotal() {
  const { lines } = useCart()
  return (
    <div className="subtotal">
      <p><span>Subtotal estimado</span><strong>{money(subtotal(lines))}</strong></p>
      {lines.some(isCustom) && <p className="small">Há item sob consulta, que não entra nesta soma.</p>}
      <p className="small">Entrega: taxa a confirmar conforme endereço. Valores e disponibilidade sujeitos à confirmação pelo WhatsApp.</p>
    </div>
  )
}

export function CartDrawer() {
  const { lines, drawer, setDrawer } = useCart()
  const close = () => setDrawer(false)
  return (
    <Sheet open={drawer} onClose={close} label="Carrinho" className="drawer">
      <div className="drawer-head">
        <h2>Seu carrinho</h2>
        <button type="button" className="icon-btn" onClick={close} aria-label="Fechar carrinho"><Icon name="close" size={24} /></button>
      </div>
      {lines.length ? (
        <>
          <div className="drawer-scroll"><CartLines /></div>
          <div className="drawer-foot">
            <Subtotal />
            <Link className="btn wide" to="/pedido" onClick={close}>Finalizar pedido</Link>
            <button type="button" className="link" onClick={close}>Continuar escolhendo</button>
          </div>
        </>
      ) : (
        <div className="empty">
          <Img name="logo-selo" alt="" sizes="110px" />
          <p className="empty-t">Nenhuma boa notícia por aqui ainda.</p>
          <p>Escolha um arranjo pronto ou monte o presente do seu jeito.</p>
          <Link className="btn" to="/catalogo" onClick={close}>Escolher flores</Link>
          <Link className="link" to="/monte" onClick={close}>Monte seu presente</Link>
        </div>
      )}
    </Sheet>
  )
}
