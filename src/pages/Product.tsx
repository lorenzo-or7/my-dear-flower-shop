import { useRef, useState } from 'react'
import { ExtrasPicker, AdultCheck } from '../components/Extras'
import { ratio } from '../components/ProductCard'
import { Img, Qty } from '../components/ui'
import { categories, gallery, getVariant, isAdult, type Product, type Variant } from '../data/catalog'
import { extraImg } from '../data/scene'
import { waLink } from '../data/store'
import { clampQty, unitPrice, type Line } from '../lib/cart'
import { money } from '../lib/format'
import { Link } from '../lib/router'
import { newUid, useCart } from '../state/cart-context'

/** Foto da variante; nos mimos e velas, o recorte de cada item */
const thumb = (p: Product, v: Variant) => v.shot?.img ?? (p.id === 'mimos' ? extraImg(v.id) : p.id === 'velas' ? extraImg(`vela-${v.id}`) : undefined)

export function ProductPage({ product: p, editUid }: { product: Product; editUid: string | null }) {
  const { lines, add, replace, setDrawer, announce, adult } = useCart()
  const editing = lines.find((l) => l.uid === editUid && l.productId === p.id)
  const [line, setLine] = useState<Line>(() => editing ?? {
    uid: newUid(), productId: p.id, variantId: p.variants[0].id, qty: 1, extras: [], choice: p.choice?.options[0],
  })
  const [shotAt, setShotAt] = useState(editing && p.cover ? 1 : 0)
  const [tried, setTried] = useState(false)
  const form = useRef<HTMLFormElement>(null)
  const set = (patch: Partial<Line>) => setLine((l) => ({ ...l, ...patch }))

  const v = getVariant(p, line.variantId)
  const shots = gallery(p, v)
  const shot = shots[shotAt] ?? shots[0]
  const size = v.size ?? p.size
  const adultItem = isAdult(p.id, v.id, line.extras)
  const cat = categories.find((c) => c.id === p.categories[0])!

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    if (adultItem && !adult) {
      setTried(true)
      form.current?.querySelector<HTMLInputElement>('.adult-input')?.focus()
      return
    }
    if (editing) {
      replace(line)
      announce(`${p.name} atualizado no carrinho`)
    } else {
      add(line)
      announce(`${p.name} adicionado ao carrinho`)
      set({ uid: newUid() })
    }
    setDrawer(true)
  }

  return (
    <div className="wrap product">
      <nav className="crumbs" aria-label="Você está em"><Link to="/catalogo">Catálogo</Link><span aria-hidden="true">/</span><Link to={`/catalogo?c=${cat.id}`}>{cat.name}</Link></nav>
      <div className="product-media">
        <figure style={ratio(shot.img)}><Img key={shot.img} name={shot.img} alt={shot.alt} eager /></figure>
        {shots.length > 1 && (
          <div className="thumbs" role="group" aria-label="Fotos do produto">
            {shots.map((s, i) => (
              <button key={s.img} type="button" aria-pressed={i === shotAt} aria-label={`Foto ${i + 1}: ${s.alt}`} onClick={() => setShotAt(i)}><Img name={s.img} alt="" /></button>
            ))}
          </div>
        )}
      </div>
      <form className="product-form" ref={form} onSubmit={submit}>
        <h1>{p.name}</h1>
        <p className="product-price" aria-live="polite">{money(v.price)}</p>
        <p>{p.description}</p>
        {p.includes && <ul className="includes">{p.includes.map((i) => <li key={i}>{i}</li>)}</ul>}

        {p.variants.length > 1 && (
          <fieldset className={`variants ${thumb(p, p.variants[0]) ? 'with-photo' : ''}`}>
            <legend>{p.variantLabel}</legend>
            {p.variants.map((x) => (
              <label key={x.id}>
                <input type="radio" name="variante" value={x.id} checked={x.id === v.id} onChange={() => { set({ variantId: x.id }); setShotAt(p.cover ? 1 : 0) }} />
                {thumb(p, x) && <Img name={thumb(p, x)!} alt="" sizes="80px" />}
                <span>{x.name}{x.size && <small>{x.size.replace(' (A×L)', '')}</small>}</span>
                <b>{money(x.price)}</b>
              </label>
            ))}
          </fieldset>
        )}
        {size && <p className="size">{size}</p>}

        {p.choice && (
          <fieldset className="chips">
            <legend>{p.choice.label}</legend>
            {p.choice.options.map((o) => (
              <label key={o}><input type="radio" name="escolha" checked={line.choice === o} onChange={() => set({ choice: o })} /><span>{o}</span></label>
            ))}
          </fieldset>
        )}

        {p.id === 'mimos' && adultItem && <AdultCheck error={tried} />}

        {p.extras.length > 0 && (
          <details className="more" open={line.extras.length > 0 || undefined}>
            <summary>Acrescentar um mimo<span>{line.extras.length ? `${line.extras.length} por unidade` : 'opcional'}</span></summary>
            <ExtrasPicker available={p.extras} value={line.extras} onChange={(extras) => set({ extras })} keychainName={line.keychainName ?? ''} onKeychain={(keychainName) => set({ keychainName })} />
          </details>
        )}
        {(p.fresh || p.noteLabel) && (
          <details className="more" open={!!(line.tones || line.message) || undefined}>
            <summary>Deixar preferências<span>opcional</span></summary>
            {p.fresh && <label className="field">Tons de que a pessoa gosta
              <input type="text" maxLength={120} value={line.tones ?? ''} onChange={(e) => set({ tones: e.target.value })} placeholder="Ex.: tons claros, sem vermelho" />
            </label>}
            <label className="field">{p.noteLabel ?? 'Mensagem para o cartãozinho'}
              <textarea rows={3} maxLength={400} value={line.message ?? ''} onChange={(e) => set({ message: e.target.value })} />
            </label>
          </details>
        )}

        {adultItem && !adult && tried && p.id !== 'mimos' && <p className="error" role="alert">Confirme a maioridade em “Para brindar” ou retire a bebida.</p>}
        <div className="buy">
          <Qty value={line.qty} onChange={(n) => set({ qty: clampQty(n) })} label="Quantidade" />
          <button type="submit" className="btn">{editing ? 'Salvar alterações' : 'Adicionar ao carrinho'}</button>
          <p className="buy-total"><span>Total do item</span><strong aria-live="polite">{money(unitPrice(line) * line.qty)}</strong></p>
        </div>
        <ul className="notes">
          {p.notes.map((n) => <li key={n}>{n}</li>)}
          <li>Valores e disponibilidade sujeitos à confirmação pelo WhatsApp.</li>
        </ul>
        <a className="link" href={waLink(`Olá, My Dear! Tenho uma dúvida sobre ${p.name}${p.variants.length > 1 ? ` (${v.name})` : ''}.`)} target="_blank" rel="noopener noreferrer">Perguntar sobre este presente</a>
      </form>
    </div>
  )
}
