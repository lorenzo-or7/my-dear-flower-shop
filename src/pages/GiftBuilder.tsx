import { useEffect, useRef, useState } from 'react'
import { ExtrasPicker } from '../components/Extras'
import { ratio } from '../components/ProductCard'
import { Scene } from '../components/Scene'
import { Icon, Img, Qty, Sheet, Sprig, Waves } from '../components/ui'
import { commonExtras, coverShot, extraById, variantShot, getVariant, hasRange, isAdult, minPrice, productById, products, type Product } from '../data/catalog'
import { images } from '../data/images.gen'
import { pieceFor } from '../data/scene'
import { clampQty, countExtra, CUSTOM_ID, lineTotal, unitPrice, type Line } from '../lib/cart'
import { money } from '../lib/format'
import { describeLine } from '../lib/order'
import { emptyGift, newUid, useCart } from '../state/cart-context'

const GROUPS: { name: string; items: Product[] }[] = [
  { name: 'Buquês', items: products.filter((p) => p.categories.includes('buques')) },
  { name: 'Arranjos especiais', items: products.filter((p) => p.categories.includes('arranjos')) },
  { name: 'Conjuntos prontos', items: products.filter((p) => p.categories.includes('conjuntos')) },
]
const STEPS = ['Escolha', 'Personalize', 'Revise'] as const

export function GiftBuilder() {
  const { gift: g, setGift, add, replace, setDrawer, announce, adult } = useCart()
  const [error, setError] = useState('')
  const [preview, setPreview] = useState(false)
  const title = useRef<HTMLHeadingElement>(null)
  const panel = useRef<HTMLDivElement>(null)
  const lastStep = useRef(g.step)
  const custom = g.productId === CUSTOM_ID
  const p = productById.get(g.productId)
  const chosen = custom || !!p
  const v = p && getVariant(p, g.variantId)
  const piece = pieceFor(p, v?.id ?? '')

  const line: Line = {
    uid: g.uid || 'rascunho', productId: g.productId, variantId: v?.id ?? '', qty: g.qty, extras: g.extras,
    choice: p?.choice ? g.choice || p.choice.options[0] : undefined,
    tones: g.tones, message: g.message, keychainName: g.keychainName, idea: custom ? g.idea : '', wantsPhotoRef: g.wantsPhotoRef,
  }
  const name = custom ? 'Presente sob medida' : p ? `${p.name}${p.variants.length > 1 ? `, ${v!.name.toLowerCase()}` : ''}` : ''
  const total = custom ? (lineTotal(line) ? `A orçar + ${money(lineTotal(line))}` : 'A orçar') : money(chosen ? lineTotal(line) : 0)

  useEffect(() => {
    if (lastStep.current !== g.step) {
      title.current?.focus({ preventScroll: true })
      const top = document.querySelector('.steps')!.getBoundingClientRect().top + scrollY - 86
      if (scrollY > top) scrollTo({ top, behavior: 'instant' })
    }
    lastStep.current = g.step
  }, [g.step])

  const pick = (productId: string) => {
    const np = productById.get(productId)
    const ok = np?.extras ?? commonExtras
    setError('')
    setGift({ productId, variantId: np?.variants[0].id ?? '', choice: '', extras: g.extras.filter((e) => ok.includes(e)) })
    requestAnimationFrame(() => requestAnimationFrame(() => panel.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' })))
  }
  const go = (step: 1 | 2 | 3) => {
    if (step > 1 && !chosen) return setError('Escolha um arranjo, um conjunto ou a opção sob medida para continuar.')
    if (step === 3 && custom && !g.idea.trim()) {
      setGift({ step: 2 })
      return setError('Descreva em uma frase o que você imaginou, para a loja conseguir orçar.')
    }
    if (step === 3 && isAdult(g.productId, g.variantId, g.extras) && !adult) {
      setGift({ step: 2 })
      return setError('Confirme a maioridade em “Para brindar” ou retire a bebida.')
    }
    setError('')
    setGift({ step })
  }
  const finish = () => {
    if (g.uid) replace(line)
    else add({ ...line, uid: newUid() })
    announce('Presente adicionado ao carrinho')
    setGift(emptyGift)
    setDrawer(true)
  }
  const scene = <Scene productId={g.productId} variantId={v?.id ?? ''} extras={g.extras} message={g.message} keychainName={g.keychainName} qty={g.qty} />

  return (
    <div className="bench">
      <header className="bench-head">
        <h1>Monte seu presente</h1>
        <ol className="steps">
          {STEPS.map((s, i) => {
            const n = i + 1, state = g.step === n ? 'atual' : g.step > n ? 'feita' : 'pendente'
            return (
              <li key={s} data-state={state}>
                <button type="button" aria-current={state === 'atual' ? 'step' : undefined} onClick={() => go(n as 1 | 2 | 3)}>
                  <span>{state === 'feita' ? <Icon name="check" size={16} /> : n}</span>{s}{state === 'feita' && <em className="sr-only"> (concluída)</em>}
                </button>
              </li>
            )
          })}
        </ol>
      </header>

      <div className="bench-main" key={g.step}>
        {g.step === 1 && (
          <>
            <h2 ref={title} tabIndex={-1}>O que vai dentro do envelope?</h2>
            {GROUPS.map((gr) => {
              const sel = gr.items.find((x) => x.id === g.productId)
              return (
                <fieldset key={gr.name} className="bases">
                  <legend>{gr.name}</legend>
                  <div className="tiles">
                    {gr.items.map((x) => {
                      const on = x === sel
                      const img = (on && v && !x.cover ? variantShot(x, v) : coverShot(x)).img
                      return (
                        <label key={x.id} className="tile" style={ratio(coverShot(x).img)}>
                          <input type="radio" name="base" checked={on} onChange={() => pick(x.id)} />
                          <span className="tile-img"><Img key={img} name={img} alt="" sizes="(min-width: 700px) 22vw, 46vw" /><i><Icon name="check" size={18} /></i></span>
                          <strong>{x.name}</strong>
                          <small>{x.short}</small>
                          <b>{hasRange(x) && <small>a partir de </small>}{money(minPrice(x))}</b>
                        </label>
                      )
                    })}
                  </div>
                  {sel && (
                    <div className="tile-more" ref={panel}>
                      <p>{sel.description}</p>
                      {sel.includes && <ul className="includes">{sel.includes.map((i) => <li key={i}>{i}</li>)}</ul>}
                      {sel.variants.length > 1 && (
                        <fieldset className="sizes"><legend>{sel.variantLabel}</legend>
                          {sel.variants.map((y) => (
                            <label key={y.id}>
                              <input type="radio" name="var" checked={v!.id === y.id} onChange={() => setGift({ variantId: y.id })} />
                              {y.shot && <span className="sizes-img" style={ratio(y.shot.img)}><Img name={y.shot.img} alt="" /></span>}
                              <strong>{y.name}</strong>{y.size && <small>{y.size.replace(' (A×L)', '')}</small>}<b>{money(y.price)}</b>
                            </label>
                          ))}
                        </fieldset>
                      )}
                      {sel.size && <p className="small">{sel.size}</p>}
                      {sel.choice && (
                        <fieldset className="chips"><legend>{sel.choice.label}</legend>
                          {sel.choice.options.map((o) => <label key={o}><input type="radio" name="esc" checked={line.choice === o} onChange={() => setGift({ choice: o })} /><span>{o}</span></label>)}
                        </fieldset>
                      )}
                    </div>
                  )}
                </fieldset>
              )
            })}
            <fieldset className="bases">
              <legend>Outra ideia</legend>
              <label className="tile blank">
                <input type="radio" name="base" checked={custom} onChange={() => pick(CUSTOM_ID)} />
                <span className="tile-img"><Sprig kind="rosa" /><i><Icon name="check" size={18} /></i></span>
                <span><strong>Sob medida</strong><small>Descreva o que imaginou e a loja faz o orçamento.</small><b>Sob consulta</b></span>
              </label>
            </fieldset>
          </>
        )}

        {g.step === 2 && (
          <>
            <h2 ref={title} tabIndex={-1}>Deixe com a cara de quem recebe</h2>
            <p>Tudo aqui é opcional{custom ? ', menos a descrição da sua ideia' : ''}.</p>
            <div className="prefs">
              {custom && <label className="field">O que você imaginou?
                <textarea rows={3} maxLength={500} value={g.idea} onChange={(e) => setGift({ idea: e.target.value })} placeholder="Ex.: arranjo baixo para mesa de jantar, em tons de branco" aria-required="true" />
              </label>}
              <label className="field recado">{p?.noteLabel ?? 'Recado que vai junto'}
                <textarea rows={4} maxLength={400} value={g.message} onChange={(e) => setGift({ message: e.target.value })} placeholder="Escreva aqui e veja o cartão na prévia" />
              </label>
              {(custom || p?.fresh) && <label className="field">Tons de que a pessoa gosta
                <input type="text" maxLength={120} value={g.tones} onChange={(e) => setGift({ tones: e.target.value })} placeholder="Em branco, vão as flores do dia" />
                <small>É uma preferência. As espécies e cores finais dependem da estação.</small>
              </label>}
              {(custom || p?.fresh) && <label className="check">
                <input type="checkbox" checked={g.wantsPhotoRef} onChange={(e) => setGift({ wantsPhotoRef: e.target.checked })} />
                <span>Tenho uma foto de referência<small>Avisamos a loja no pedido. Você anexa a foto na conversa do WhatsApp.</small></span>
              </label>}
            </div>
            <h3 className="h-extra">Para acompanhar</h3>
            {p?.includes && <p className="small">Já incluso neste conjunto: {p.includes.join(', ')}. O que você acrescentar aqui é à parte.</p>}
            <ExtrasPicker available={p?.extras ?? commonExtras} value={g.extras} onChange={(extras) => setGift({ extras })} keychainName={g.keychainName} onKeychain={(keychainName) => setGift({ keychainName })} />
          </>
        )}

        {g.step === 3 && (
          <>
            <h2 ref={title} tabIndex={-1}>Leia antes de fechar o envelope</h2>
            <div className="paper">
              <div className="paper-top">
                <p>Curitiba, {new Intl.DateTimeFormat('pt-BR', { day: 'numeric', month: 'long', timeZone: 'America/Sao_Paulo' }).format(new Date())}</p>
                <Waves />
                <div className="stamp"><Img name="logo-selo" alt="" sizes="60px" /></div>
              </div>
              <table>
                <caption className="sr-only">Itens do presente</caption>
                <tbody>
                  <tr className="first">
                    <th scope="row">{name}
                      {custom && g.idea.trim() && <small>{g.idea.trim()}</small>}
                      {(v?.size ?? p?.size) && <small>{v?.size ?? p?.size}</small>}
                      {p?.includes && <small>Inclui {p.includes.join(', ')}</small>}
                      {line.choice && <small>{p?.choice?.label}: {line.choice}</small>}
                    </th>
                    <td>{custom ? 'a orçar' : money(v!.price)}</td>
                  </tr>
                  {[...new Set(g.extras)].map((id) => {
                    const e = extraById.get(id)!, n = countExtra(g.extras, id)
                    return <tr key={id}><th scope="row">{n > 1 && `${n} × `}{e.name}{e.keychain && g.keychainName.trim() && <small>Nome: {g.keychainName.trim()}</small>}</th><td>{money(e.price * n)}</td></tr>
                  })}
                </tbody>
              </table>
              {g.message.trim() && <blockquote>{g.message.trim()}</blockquote>}
              {g.tones.trim() && <p>Preferência de tons: {g.tones.trim()}</p>}
              {g.wantsPhotoRef && <p>Vou enviar uma foto de referência na conversa.</p>}
              <div className="paper-sum">
                <Qty value={g.qty} onChange={(n) => setGift({ qty: clampQty(n) })} label="Quantidade deste presente" />
                <p>{g.qty > 1 && <small>{g.qty} × {custom ? 'complementos ' : ''}{money(unitPrice(line))}</small>}<strong>{total}</strong></p>
              </div>
              <div className="actions">
                <button type="button" className="link" onClick={() => go(1)}>Trocar o arranjo</button>
                <button type="button" className="link" onClick={() => go(2)}>Ajustar recado e complementos</button>
              </div>
            </div>
            <p className="small">Flores e cores finais podem variar. Disponibilidade, valor final e entrega são confirmados pela loja no WhatsApp.</p>
          </>
        )}
      </div>

      <aside className="bench-view" aria-label="Prévia do presente">
        <div className="bench-scene">
          {scene}
          <p className="bench-cap">Prévia ilustrativa. Cada arranjo é único.</p>
        </div>
        <div className="bench-bar">
          {error && <p className="error" role="alert">{error}</p>}
          <button type="button" className="bar-view" onClick={() => setPreview(true)} aria-label="Ver a prévia e o resumo">
            {piece ? <Img name={piece.img} alt="" sizes={`${images[piece.img].w > 600 ? 480 : 60}px`} /> : <Img name="logo-selo" alt="" sizes="50px" />}
          </button>
          <p className="bar-sum"><span>{name || 'Nenhum arranjo ainda'}</span><strong aria-live="polite">{total}</strong></p>
          {g.step > 1 && <button type="button" className="link" onClick={() => go((g.step - 1) as 1 | 2)}>Voltar</button>}
          {g.step < 3
            ? <button type="button" className="btn" onClick={() => go((g.step + 1) as 2 | 3)}>{g.step === 1 ? 'Personalizar' : 'Revisar'}</button>
            : <button type="button" className="btn" onClick={finish}>{g.uid ? 'Salvar no carrinho' : 'Adicionar ao carrinho'}</button>}
        </div>
      </aside>

      <Sheet open={preview} onClose={() => setPreview(false)} label="Prévia do presente" className="peek">
        <button type="button" className="icon-btn peek-x" onClick={() => setPreview(false)} aria-label="Fechar prévia"><Icon name="close" size={24} /></button>
        {scene}
        <div className="peek-t">
          <p className="empty-t">{name || 'Escolha as flores para começar'}</p>
          {chosen && <ul>{describeLine(line).map((d) => <li key={d}>{d}</li>)}</ul>}
          <p className="small">Prévia ilustrativa. Cada arranjo é único.</p>
        </div>
      </Sheet>
    </div>
  )
}
