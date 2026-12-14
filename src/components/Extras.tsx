import { extraById, type ExtraGroup, type ExtraId } from '../data/catalog'
import { extraImg } from '../data/scene'
import { countExtra, maxOf, setExtra } from '../lib/cart'
import { money } from '../lib/format'
import { useCart } from '../state/cart-context'
import { Icon, Img } from './ui'

const ORDER: ExtraGroup[] = ['Embalagem', 'Doces', 'Pelúcias', 'Cartão e velas', 'Para brindar']

export function ExtrasPicker({ available, value, onChange, keychainName, onKeychain }: {
  available: ExtraId[]; value: ExtraId[]; onChange: (v: ExtraId[]) => void; keychainName: string; onKeychain: (v: string) => void
}) {
  const { announce } = useCart()
  const all = available.map((id) => extraById.get(id)!)
  return (
    <div className="extras">
      <p className="small">Miniaturas ilustrativas.</p>
      {ORDER.map((g) => {
        const items = all.filter((e) => e.group === g)
        if (!items.length) return null
        return (
          <section key={g} aria-label={g}>
            <h4>{g}</h4>
            <ul>
              {items.map((e) => {
                const n = countExtra(value, e.id), img = extraImg(e.id)
                const set = (q: number) => {
                  onChange(setExtra(value, e.id, q))
                  announce(q ? `${e.name}: ${q}` : `${e.name} retirado`)
                }
                return (
                  <li key={e.id} data-on={n > 0} data-wide={!img}>
                    {img && <span className="ex-img"><Img name={img} alt="" sizes="160px" /></span>}
                    <div className="ex-t"><strong>{e.name}</strong>{e.detail && <small>{e.detail}</small>}<b>{money(e.price)}</b></div>
                    {/* O mesmo botão "mais" fica montado: o foco não se perde ao adicionar */}
                    <div className="ex-qty" data-on={n > 0} role="group" aria-label={e.name}>
                      {n > 0 && <><button type="button" onClick={() => set(n - 1)} aria-label={`Tirar ${e.name}`}><Icon name="minus" size={16} /></button><output>{n}</output></>}
                      <button key="mais" type="button" className="mais" disabled={n >= maxOf(e.id)} onClick={() => set(n + 1)} aria-label={`Adicionar ${e.name}`}><Icon name="plus" size={16} />{n === 0 && 'Adicionar'}</button>
                    </div>
                    {e.keychain && n > 0 && (
                      <label className="field">Nome no chaveiro (opcional)
                        <input type="text" maxLength={24} value={keychainName} onChange={(ev) => onKeychain(ev.target.value)} autoComplete="off" />
                      </label>
                    )}
                    {e.adult && n > 0 && <AdultCheck />}
                  </li>
                )
              })}
            </ul>
          </section>
        )
      })}
    </div>
  )
}

/** Um único aceite vale para o pedido; não é salvo entre visitas */
export function AdultCheck({ error }: { error?: boolean }) {
  const { adult, setAdult } = useCart()
  return (
    <div className="adult" data-error={error && !adult}>
      <label className="check">
        <input type="checkbox" className="adult-input" checked={adult} onChange={(e) => setAdult(e.target.checked)} />
        <span>Tenho 18 anos ou mais<small>A loja confirma a maioridade na venda de bebida alcoólica.</small></span>
      </label>
      {error && !adult && <p className="error" role="alert">Confirme a maioridade para pedir Chandon Baby, ou retire a bebida.</p>}
    </div>
  )
}
