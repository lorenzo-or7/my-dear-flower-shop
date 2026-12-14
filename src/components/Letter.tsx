import type { CSSProperties } from 'react'
import { useSeen, Img, Waves } from './ui'

const PETALS = [[6, 30, 24, 1], [20, 7, -30, .8], [91, 24, 60, 1.1], [84, 49, -12, .75], [3, 62, 100, .7]]

/** Correspondência: o envelope abre uma única vez, quando aparece na tela */
export function Letter() {
  const ref = useSeen<HTMLDivElement>()
  return (
    <div className="envelope" ref={ref} aria-hidden="true">
      <div className="env-back" />
      <div className="env-flap" />
      <div className="env-photo"><Img name="arranjo-branco-verde" alt="" sizes="220px" /></div>
      <div className="env-sheet">
        <Img name="logo-nome" alt="" sizes="150px" />
        <i /><i /><i />
      </div>
      <div className="env-bloom"><Img name="c-tulipas" alt="" sizes="(min-width: 900px) 34vw, 70vw" /></div>
      <div className="env-front"><span /><span /><span /></div>
      <div className="env-stamp"><Img name="buque-colorido" alt="" sizes="90px" /></div>
      <Waves className="env-waves" />
      {PETALS.map(([x, y, r, s], i) => (
        <svg key={i} className="petal" viewBox="0 0 40 56" style={{ left: `${x}%`, top: `${y}%`, '--rot': `${r}deg`, '--s': s, '--i': i } as CSSProperties}>
          <path d="M20 54C6 44 1 30 5 15 8 5 15 1 21 3c4-3 12 2 14 12 3 14-2 29-15 39Z" /><path d="M20 50c-1-14 0-28 2-40" />
        </svg>
      ))}
    </div>
  )
}
