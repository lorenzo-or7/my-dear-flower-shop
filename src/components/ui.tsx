import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { images, type ImageKey } from '../data/images.gen'
import { MAX_QTY } from '../lib/cart'

export function Img({ name, alt, sizes = '100vw', eager, className, style }: {
  name: ImageKey; alt: string; sizes?: string; eager?: boolean; className?: string; style?: CSSProperties
}) {
  const i = images[name]
  return (
    <img
      src={i.srcs[i.srcs.length - 1][1]}
      srcSet={i.srcs.length > 1 ? i.srcs.map(([w, u]) => `${u} ${w}w`).join(', ') : undefined}
      sizes={i.srcs.length > 1 ? sizes : undefined}
      width={i.w} height={i.h} alt={alt} className={className} style={style}
      loading={eager ? 'eager' : 'lazy'} decoding={eager ? 'sync' : 'async'} fetchPriority={eager ? 'high' : undefined}
    />
  )
}

/** Marca o elemento com .in quando entra na tela (uma vez). O visual fica no CSS. */
export function useSeen<T extends Element>() {
  const ref = useRef<T>(null)
  useEffect(() => {
    const el = ref.current
    if (!el || !('IntersectionObserver' in window)) return
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) {
        el.classList.add('in')
        io.disconnect()
      }
    }, { rootMargin: '0px 0px -12% 0px' })
    io.observe(el)
    return () => io.disconnect()
  }, [])
  return ref
}

const ICONS = {
  bag: 'M6 8h12l1 12H5L6 8Zm3 0V7a3 3 0 0 1 6 0v1',
  close: 'M6 6l12 12M18 6L6 18',
  plus: 'M12 5v14M5 12h14',
  minus: 'M5 12h14',
  prev: 'M15 5l-7 7 7 7',
  next: 'M9 5l7 7-7 7',
  check: 'M5 12.5l4.5 4.5L19 7.5',
  search: 'M11 18a7 7 0 1 1 0-14 7 7 0 0 1 0 14Zm5-2l4 4',
  pin: 'M12 21s-6.5-6-6.5-11a6.5 6.5 0 0 1 13 0c0 5-6.5 11-6.5 11Zm0-8.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z',
  chat: 'M4 20l1.4-4A8 8 0 1 1 8.5 19L4 20Z',
  camera: 'M7.5 3.5h9a4 4 0 0 1 4 4v9a4 4 0 0 1-4 4h-9a4 4 0 0 1-4-4v-9a4 4 0 0 1 4-4ZM12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm4.8-8.9v.1',
}
export const Icon = ({ name, size = 20 }: { name: keyof typeof ICONS; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={ICONS[name]} />
  </svg>
)
export const Stars = () => (
  <span className="stars" role="img" aria-label="5 de 5 estrelas">
    {[0, 1, 2, 3, 4].map((i) => (
      <svg key={i} width="15" height="15" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
        <path d="M10 1.8l2.5 5.2 5.7.8-4.1 4 1 5.7L10 14.8l-5.1 2.7 1-5.7-4.1-4 5.7-.8L10 1.8Z" />
      </svg>
    ))}
  </span>
)

/** Ramos no traço da logo: linha única, pontas arredondadas, desenhados ao entrar na tela */
const SPRIGS = {
  rosa: ['M46 112c-2-24-2-38 3-56', 'M48 78c-10-2-18-10-19-22 12 0 19 8 19 22Z', 'M47 92c9-1 18-7 21-18-12-1-20 6-21 18Z', 'M49 56c-14 0-22-9-21-22 0-5 2-9 5-12 3 5 8 6 11 5 1-6 6-10 11-11 3 4 4 8 4 12 5-1 9 0 12 3 1 14-8 25-22 25Z', 'M33 22c0 10 6 16 15 16 8 0 13-4 11-10', 'M48 38c-5-3-6-8-4-11'],
  tulipa: ['M48 112V54', 'M48 98C34 96 26 84 25 66c14 4 22 14 23 32Z', 'M48 104c10-3 18-13 20-29-12 3-19 12-20 29Z', 'M48 54c-12 0-18-9-18-20 0-7 2-13 4-18 4 3 7 6 9 9 1-5 3-9 5-12 2 3 4 7 5 12 2-3 5-6 9-9 2 5 4 11 4 18 0 11-6 20-18 20Z', 'M43 25c-2 8-1 18 5 29', 'M53 25c2 8 1 18-5 29'],
  ramo: ['M30 112c6-32 18-62 40-92', 'M36 88c-10 0-18-6-20-15 11-2 19 4 20 15Z', 'M38 82c5-8 14-11 23-8-4 9-13 13-23 8Z', 'M45 64c-9-2-16-9-16-18 11 1 17 8 16 18Z', 'M48 58c7-7 16-8 24-3-6 8-15 9-24 3Z', 'M56 42c-8-3-12-11-11-19 10 2 14 10 11 19Z', 'M59 37c7-5 15-5 22 1-7 6-15 6-22-1Z', 'M70 20c-2-7 1-13 7-16 3 7 0 13-7 16Z'],
}
export function Sprig({ kind, className = '' }: { kind: keyof typeof SPRIGS; className?: string }) {
  const ref = useSeen<SVGSVGElement>()
  return (
    <svg ref={ref} className={`sprig ${className}`} viewBox="0 0 96 120" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {SPRIGS[kind].map((d, i) => <path key={i} d={d} pathLength={1} style={{ '--i': i } as CSSProperties} />)}
    </svg>
  )
}

/** Ondas do carimbo, as mesmas que atravessam o selo na logo */
export const Waves = ({ className = '' }: { className?: string }) => (
  <svg className={`waves ${className}`} viewBox="0 0 240 64" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true">
    {[6, 23, 40, 57].map((y) => <path key={y} pathLength={1} d={`M3 ${y}c20-9 38 9 58 0s38-9 58 0 38 9 58 0 38-9 58 0`} />)}
  </svg>
)

export function Qty({ value, onChange, label }: { value: number; onChange: (n: number) => void; label: string }) {
  return (
    <div className="qty" role="group" aria-label={label}>
      <button type="button" onClick={() => onChange(value - 1)} disabled={value <= 1} aria-label="Diminuir quantidade"><Icon name="minus" size={16} /></button>
      <output aria-live="polite">{value}</output>
      <button type="button" onClick={() => onChange(value + 1)} disabled={value >= MAX_QTY} aria-label="Aumentar quantidade"><Icon name="plus" size={16} /></button>
    </div>
  )
}

/** <dialog> nativo: prende o foco, fecha com Esc e devolve o foco a quem abriu */
export function Sheet({ open, onClose, label, className, children }: {
  open: boolean; onClose: () => void; label: string; className: string; children: ReactNode
}) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const d = ref.current!
    if (open && !d.open) d.showModal()
    if (!open && d.open) d.close()
  }, [open])
  return (
    <dialog ref={ref} className={`sheet ${className}`} aria-label={label} onClose={onClose}
      onClick={(e) => { if (e.target === ref.current) onClose() }}>
      <div className="sheet-body">{children}</div>
    </dialog>
  )
}

export function Accordion({ items }: { items: { q: string; a: string }[] }) {
  const [open, setOpen] = useState<number | null>(0)
  return (
    <div className="accordion">
      {items.map((it, i) => (
        <div key={it.q} className="acc-item" data-open={open === i}>
          <h3>
            <button type="button" aria-expanded={open === i} aria-controls={`faq-${i}`} id={`faq-b-${i}`} onClick={() => setOpen(open === i ? null : i)}>
              {it.q}<Icon name="plus" />
            </button>
          </h3>
          <div className="acc-panel" id={`faq-${i}`} role="region" aria-labelledby={`faq-b-${i}`} inert={open !== i}>
            <div><p>{it.a}</p></div>
          </div>
        </div>
      ))}
    </div>
  )
}
