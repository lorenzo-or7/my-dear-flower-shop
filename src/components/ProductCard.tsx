import type { CSSProperties } from 'react'
import { coverShot, hasRange, minPrice, type Product } from '../data/catalog'
import { images } from '../data/images.gen'
import { money } from '../lib/format'
import { Link } from '../lib/router'
import { Img } from './ui'

export const PriceFrom = ({ p }: { p: Product }) => (
  <span className="price">{hasRange(p) && <small>a partir de </small>}{money(minPrice(p))}</span>
)

/** Largura proporcional à foto: na mesma linha, todas têm a mesma altura e nenhuma é cortada */
export const ratio = (img: keyof typeof images) => ({ '--r': (images[img].w / images[img].h).toFixed(3) }) as CSSProperties

/** Faz a foto "viajar" até a página do produto (View Transitions, quando há suporte) */
const travel = (e: React.MouseEvent<HTMLElement>) => {
  const f = e.currentTarget.querySelector<HTMLElement>('figure')
  if (f) f.style.viewTransitionName = 'foto-produto'
}

export function ProductCard({ p }: { p: Product }) {
  const s = coverShot(p)
  return (
    <article className="pcard" style={ratio(s.img)}>
      <Link to={`/produto/${p.id}`} onClick={travel}>
        <figure><Img name={s.img} alt={s.alt} sizes="(min-width: 700px) 30vw, 60vw" /></figure>
        <h3>{p.name}</h3>
        <PriceFrom p={p} />
        <p>{p.short}</p>
      </Link>
    </article>
  )
}
