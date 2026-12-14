import { useState } from 'react'
import { hoursTable, store, waLink } from '../data/store'
import { storeStatus } from '../lib/hours'
import { Icon, Img } from './ui'

export function Visit({ level = 2 }: { level?: 1 | 2 }) {
  const [map, setMap] = useState(false)
  const s = storeStatus()
  const H = level === 1 ? 'h1' : 'h2'
  return (
    <section className="visit" aria-labelledby="visit-t">
      <figure className="foto visit-photo"><Img name="fachada" alt="Fachada da My Dear Flower Shop, com jardim na frente e letreiro na parede branca" sizes="(min-width: 900px) 48vw, 100vw" /></figure>
      <div className="visit-info">
        <H id="visit-t">Venha ver as flores de perto</H>
        <div className="visit-top">
          <p className="visit-addr">{store.street}<br />{store.district}</p>
          <p className="status" data-open={s.open}>{s.label}<small>Em feriados, o horário pode variar.</small></p>
        </div>
        <div className="visit-mid">
          <dl className="hours">
            {hoursTable.map((h) => (
              <div key={h.days} data-today={h.idx.includes(s.day)}><dt>{h.days}{h.idx.includes(s.day) && <span className="sr-only"> (hoje)</span>}</dt><dd>{h.time}</dd></div>
            ))}
          </dl>
          <div className="visit-map">
            {map ? (
              <iframe title="Mapa do Google com a localização da My Dear Flower Shop" src={store.embed} loading="lazy" referrerPolicy="no-referrer-when-downgrade" allowFullScreen />
            ) : (
              <div className="map-ask">
                <Icon name="pin" size={26} />
                <button type="button" className="btn ghost" onClick={() => setMap(true)}>Carregar mapa</button>
                <small>O mapa é do Google e só carrega se você pedir.</small>
              </div>
            )}
          </div>
        </div>
        <div className="actions">
          <a className="btn" href={waLink('Olá, My Dear! Gostaria de um orçamento.')} target="_blank" rel="noopener noreferrer">Chamar no WhatsApp</a>
          <a className="link" href={store.route} target="_blank" rel="noopener noreferrer">Traçar rota até a loja</a>
          <a className="link" href={store.instagram} target="_blank" rel="noopener noreferrer">Ver o Instagram</a>
        </div>
      </div>
    </section>
  )
}
