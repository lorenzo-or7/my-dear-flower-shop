import { useEffect, useState } from 'react'
import { store, waLink } from '../data/store'
import { countItems } from '../lib/cart'
import { Link, type Route } from '../lib/router'
import { useCart } from '../state/cart-context'
import { Icon, Img, Sheet, Sprig } from './ui'

const NAV = [
  ['/', 'Início'],
  ['/catalogo', 'Catálogo'],
  ['/monte', 'Monte seu presente'],
  ['/sobre', 'Sobre a My Dear'],
  ['/corporativo', 'Corporativo'],
  ['/contato', 'Contato'],
] as const

const isActive = (to: string, path: string) =>
  to === '/' ? path === '/' : path.startsWith(to) || (to === '/catalogo' && path.startsWith('/produto'))

export function Header({ route }: { route: Route }) {
  const { lines, setDrawer } = useCart()
  const [menu, setMenu] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const n = countItems(lines)

  useEffect(() => {
    const f = () => setScrolled(scrollY > 12)
    f()
    addEventListener('scroll', f, { passive: true })
    return () => removeEventListener('scroll', f)
  }, [])
  useEffect(() => setMenu(false), [route.key])

  return (
    <header className="header" data-scrolled={scrolled} data-over={route.path === '/' && !scrolled}>
      <div className="wrap header-in">
        <Link to="/" className="brand" aria-label="My Dear Flower Shop, página inicial">
          <Img name="logo-selo" alt="" sizes="48px" eager />
          <Img name="logo-nome" alt="" sizes="130px" eager />
        </Link>
        <nav className="nav" aria-label="Principal">
          {NAV.slice(1).map(([to, label]) => (
            <Link key={to} to={to} aria-current={isActive(to, route.path) ? 'page' : undefined}>{label}</Link>
          ))}
        </nav>
        <div className="header-act">
          <button type="button" className="cart-btn" onClick={() => setDrawer(true)} aria-label={`Abrir carrinho, ${n} ${n === 1 ? 'item' : 'itens'}`}>
            <Icon name="bag" size={24} />
            {n > 0 && <span key={n} className="cart-n" aria-hidden="true">{n}</span>}
          </button>
          <button type="button" className="menu-btn" onClick={() => setMenu(true)} aria-haspopup="dialog">Menu</button>
        </div>
      </div>
      <Sheet open={menu} onClose={() => setMenu(false)} label="Menu" className="menu">
        <div className="menu-top">
          <Img name="logo-nome" alt="My Dear" sizes="130px" />
          <button type="button" className="icon-btn" onClick={() => setMenu(false)} aria-label="Fechar menu"><Icon name="close" size={24} /></button>
        </div>
        <nav aria-label="Menu">
          {NAV.map(([to, label]) => (
            <Link key={to} to={to} onClick={() => setMenu(false)} aria-current={isActive(to, route.path) ? 'page' : undefined}>{label}</Link>
          ))}
        </nav>
        <div className="menu-foot">
          <p>{store.street}<br />{store.district}</p>
          <a className="link" href={waLink('Olá, My Dear! Gostaria de um orçamento.')} target="_blank" rel="noopener noreferrer">WhatsApp {store.phoneLabel}</a>
        </div>
        <Sprig kind="ramo" className="menu-sprig" />
      </Sheet>
    </header>
  )
}
