import { useRef, useState } from 'react'
import { CartLines, Subtotal } from '../components/CartDrawer'
import { AdultCheck } from '../components/Extras'
import { Img } from '../components/ui'
import { waLink } from '../data/store'
import { needsAdult } from '../lib/cart'
import { todayISO } from '../lib/hours'
import { orderMessage } from '../lib/order'
import { Link } from '../lib/router'
import { useCart } from '../state/cart-context'

const PAYMENTS = ['Dinheiro', 'PIX', 'Transferência ou depósito', 'Cartão de crédito']

export function Order() {
  const { lines, prefs, setPrefs, adult, announce } = useCart()
  const generated = orderMessage(lines, prefs, adult)
  // O texto editado vale até o pedido mudar; aí o resumo é refeito
  const [draft, setDraft] = useState<{ base: string; text: string } | null>(null)
  const edited = draft?.base === generated
  const text = edited ? draft.text : generated
  const [tried, setTried] = useState(false)
  const [copied, setCopied] = useState(false)
  const area = useRef<HTMLTextAreaElement>(null)
  const adultBox = useRef<HTMLDivElement>(null)
  const blocked = needsAdult(lines) && !adult
  const onlyMimos = lines.length > 0 && lines.every((l) => l.productId === 'mimos')

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text)
    } catch {
      area.current?.select()
      if (!document.execCommand('copy')) return announce('Não foi possível copiar. Selecione o texto e copie.')
    }
    setCopied(true)
    announce('Resumo copiado')
    setTimeout(() => setCopied(false), 2500)
  }

  if (!lines.length) {
    return (
      <section className="wrap page-head empty-page">
        <Img name="logo-selo" alt="" sizes="110px" />
        <h1>Seu pedido ainda está em branco</h1>
        <p className="lede">Escolha um arranjo e volte aqui para revisar antes de enviar.</p>
        <div className="actions"><Link className="btn" to="/catalogo">Escolher flores</Link><Link className="link" to="/monte">Monte seu presente</Link></div>
      </section>
    )
  }

  return (
    <div className="wrap order">
      <header className="page-head">
        <h1>Seu pedido</h1>
        <p className="lede">Revise, complete o que quiser e envie. A loja confirma disponibilidade, valores e prazo na conversa.</p>
      </header>
      <section className="order-items" aria-labelledby="oi"><h2 id="oi">Itens</h2><CartLines />
        {onlyMimos && <p className="hint">Os mimos seguem junto com um arranjo ou outro presente. <Link to="/catalogo">Escolher um presente</Link></p>}
        <Subtotal />
      </section>
      <section className="order-form" aria-labelledby="of">
        <h2 id="of">Entrega e preferências</h2>
        <p className="small">Todos os campos são opcionais.</p>
        <fieldset className="chips"><legend>Como prefere receber?</legend>
          <label><input type="radio" name="modo" checked={prefs.mode === 'entrega'} onChange={() => setPrefs({ mode: 'entrega' })} /><span>Entrega</span></label>
          <label><input type="radio" name="modo" checked={prefs.mode === 'retirada'} onChange={() => setPrefs({ mode: 'retirada' })} /><span>Retirada na loja</span></label>
        </fieldset>
        {prefs.mode === 'entrega' && <label className="field">Bairro ou região
          <input type="text" maxLength={80} value={prefs.area} onChange={(e) => setPrefs({ area: e.target.value })} />
          <small>Taxa a confirmar conforme endereço. O endereço completo você passa na conversa.</small>
        </label>}
        <div className="two">
          <label className="field">Data desejada
            <input type="date" min={todayISO()} value={prefs.date} onChange={(e) => setPrefs({ date: e.target.value })} />
            <small>Normalmente com 24 horas de antecedência.</small>
          </label>
          <label className="field">Como prefere pagar?
            <select value={prefs.payment} onChange={(e) => setPrefs({ payment: e.target.value })}>
              <option value="">Combinar depois</option>{PAYMENTS.map((p) => <option key={p}>{p}</option>)}
            </select>
            <small>O pagamento é feito com a loja, não aqui.</small>
          </label>
        </div>
        <label className="field">Mensagem do presente<textarea rows={3} maxLength={500} value={prefs.giftMessage} onChange={(e) => setPrefs({ giftMessage: e.target.value })} /></label>
        <label className="field">Observações<textarea rows={2} maxLength={500} value={prefs.notes} onChange={(e) => setPrefs({ notes: e.target.value })} /></label>
      </section>
      <section className="order-send" aria-labelledby="os">
        <h2 id="os">Mensagem para a loja</h2>
        <label className="field">Você pode editar o texto antes de enviar
          <textarea ref={area} className="summary" rows={14} value={text} onChange={(e) => setDraft({ base: generated, text: e.target.value })} spellCheck={false} />
        </label>
        {edited && draft.text !== generated && <button type="button" className="link" onClick={() => setDraft(null)}>Voltar ao texto original</button>}
        {needsAdult(lines) && <div ref={adultBox}><AdultCheck error={tried} /></div>}
        <div className="actions">
          {blocked ? (
            // Sem link enquanto falta a confirmação: nem "abrir em nova aba" passa por cima
            <button type="button" className="btn" onClick={() => { setTried(true); adultBox.current?.querySelector('input')?.focus() }}>Abrir no WhatsApp</button>
          ) : (
            <a className="btn" href={waLink(text)} target="_blank" rel="noopener noreferrer">Abrir no WhatsApp</a>
          )}
          <button type="button" className="link" onClick={copy}>{copied ? 'Resumo copiado' : 'Copiar resumo'}</button>
        </div>
        <p className="small">O WhatsApp abre com o texto pronto e você decide quando enviar. O pedido só vale depois da confirmação da loja.</p>
      </section>
    </div>
  )
}
