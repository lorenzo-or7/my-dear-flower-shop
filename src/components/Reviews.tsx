import { useCallback, useEffect, useRef, useState } from 'react'
import { reviews, store } from '../data/store'
import { Icon, Sprig, Stars, Waves } from './ui'

const FLOWERS = ['rosa', 'tulipa', 'ramo'] as const

/** Correspondências de agradecimento: trilho com encaixe nativo, setas, teclado e toque */
export function Reviews() {
  const track = useRef<HTMLUListElement>(null)
  const [end, setEnd] = useState({ l: true, r: false })
  const read = useCallback(() => {
    const t = track.current!
    const l = t.scrollLeft < 8, r = t.scrollLeft + t.clientWidth > t.scrollWidth - 8
    setEnd((e) => (e.l === l && e.r === r ? e : { l, r }))
  }, [])
  useEffect(() => {
    read()
    const o = new ResizeObserver(read)
    o.observe(track.current!)
    return () => o.disconnect()
  }, [read])
  const step = (n: number) => {
    const t = track.current!, card = t.firstElementChild as HTMLElement
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
    t.scrollBy({ left: n * (card.offsetWidth + parseFloat(getComputedStyle(t).columnGap)), behavior: calm ? 'instant' : 'smooth' })
  }
  return (
    <section className="reviews" aria-labelledby="rev-t">
      <div className="wrap reviews-head">
        <div>
          <h2 id="rev-t">Notícias de quem já recebeu</h2>
          <p>Quem compra destaca a beleza e a qualidade dos arranjos, a atenção aos detalhes, o atendimento e a rapidez.</p>
        </div>
        <a className="rating-big" href={store.maps} target="_blank" rel="noopener noreferrer">
          <span className="rating-seal">
            <svg viewBox="0 0 120 120" fill="none" stroke="currentColor" aria-hidden="true"><circle cx="60" cy="60" r="58" strokeWidth="1.6" /><circle cx="60" cy="60" r="51" strokeWidth="1" strokeDasharray="1.5 4" strokeLinecap="round" /></svg>
            <strong>{store.rating.value}</strong><Stars />
          </span>
          <span>{store.rating.count} avaliações<br />no Google</span>
        </a>
        <div className="rev-nav">
          <button type="button" onClick={() => step(-1)} disabled={end.l} aria-controls="rev-track" aria-label="Avaliações anteriores"><Icon name="prev" /></button>
          <button type="button" onClick={() => step(1)} disabled={end.r} aria-controls="rev-track" aria-label="Próximas avaliações"><Icon name="next" /></button>
        </div>
      </div>
      <div className="wrap">
        <ul className="rev-track" id="rev-track" ref={track} onScroll={read} tabIndex={0} aria-label="Avaliações de clientes">
          {reviews.map((r, i) => (
            <li key={r.name}>
              <figure>
                <div className="pc-top" aria-hidden="true"><Waves /><span className="pc-stamp"><Sprig kind={FLOWERS[i % 3]} /></span></div>
                <blockquote>{r.text}</blockquote>
                <figcaption><span>{r.name}</span>{r.stars && <Stars />}</figcaption>
              </figure>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
