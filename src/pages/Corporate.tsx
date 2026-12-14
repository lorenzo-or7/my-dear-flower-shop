import { useState } from 'react'
import { Img } from '../components/ui'
import { waLink } from '../data/store'
import { todayISO } from '../lib/hours'
import { corporateMessage, type CorporateForm } from '../lib/order'

const OCCASIONS = ['Aniversário', 'Fechamento de contrato', 'Boas-vindas', 'Convite', 'Experiência para clientes', 'Relacionamento com parceiros']

export function Corporate() {
  const [f, setF] = useState<CorporateForm>({ occasion: '', need: '', qty: '', date: '' })
  const set = (p: Partial<CorporateForm>) => setF((s) => ({ ...s, ...p }))
  return (
    <div className="wrap corporate">
      <header className="page-head">
        <h1>Flores que cuidam das relações da sua empresa</h1>
        <p className="lede">Pequenos gestos de cuidado ajudam a construir relações duradouras e de confiança com clientes, parceiros e equipe.</p>
      </header>
      <figure><Img name="corporativo" sizes="(min-width: 900px) 46vw, 92vw" alt="Buquês pequenos, Dear Letters e Dear Bags preparados em quantidade" eager /><figcaption>Buquês, Dear Letters e Dear Bags em quantidade. Imagem ilustrativa.</figcaption></figure>
      <section className="corp-form" aria-labelledby="cf">
        <h2 id="cf">Conte o que você precisa</h2>
        <p>Condições especiais sob consulta. Preencha só o que já souber.</p>
        <fieldset className="chips"><legend>Ocasião</legend>
          {OCCASIONS.map((o) => <label key={o}><input type="radio" name="oc" checked={f.occasion === o} onChange={() => set({ occasion: o })} /><span>{o}</span></label>)}
        </fieldset>
        <label className="field">O que você imagina?<textarea rows={3} maxLength={600} value={f.need} onChange={(e) => set({ need: e.target.value })} /></label>
        <div className="two">
          <label className="field">Quantidade aproximada<input type="text" inputMode="numeric" maxLength={30} value={f.qty} onChange={(e) => set({ qty: e.target.value })} /></label>
          <label className="field">Data<input type="date" min={todayISO()} value={f.date} onChange={(e) => set({ date: e.target.value })} /></label>
        </div>
        <a className="btn" href={waLink(corporateMessage(f))} target="_blank" rel="noopener noreferrer">Conversar sobre parcerias</a>
        <p className="small">O WhatsApp abre com essas informações escritas. Você revisa e envia.</p>
      </section>
    </div>
  )
}
