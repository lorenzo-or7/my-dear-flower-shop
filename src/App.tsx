import { useEffect, useRef } from 'react'
import { CartDrawer } from './components/CartDrawer'
import { Footer } from './components/Footer'
import { Header } from './components/Header'
import { productById } from './data/catalog'
import { Link, useRoute, type Route } from './lib/router'
import { About } from './pages/About'
import { Catalog } from './pages/Catalog'
import { Contact } from './pages/Contact'
import { Corporate } from './pages/Corporate'
import { GiftBuilder } from './pages/GiftBuilder'
import { Home } from './pages/Home'
import { Order } from './pages/Order'
import { Privacy } from './pages/Privacy'
import { ProductPage } from './pages/Product'
import { useCart } from './state/cart-context'

function resolve(r: Route): { title: string; view: React.ReactNode } {
  const [a, b] = r.parts
  if (!a) return { title: '', view: <Home /> }
  if (a === 'catalogo') return { title: 'Catálogo', view: <Catalog key={r.query.get('c')} initial={r.query.get('c')} /> }
  if (a === 'produto') {
    const p = productById.get(b)
    if (p) return { title: p.name, view: <ProductPage key={r.key} product={p} editUid={r.query.get('editar')} /> }
  }
  if (a === 'monte') return { title: 'Monte seu presente', view: <GiftBuilder /> }
  if (a === 'sobre') return { title: 'Somos mensageiros', view: <About /> }
  if (a === 'corporativo') return { title: 'Parcerias corporativas', view: <Corporate /> }
  if (a === 'contato') return { title: 'Contato e visita', view: <Contact /> }
  if (a === 'pedido') return { title: 'Seu pedido', view: <Order /> }
  if (a === 'privacidade') return { title: 'Privacidade', view: <Privacy /> }
  return {
    title: 'Página não encontrada',
    view: (
      <section className="wrap page-head">
        <h1>Esta carta não chegou ao destino</h1>
        <p className="lede">O endereço não existe ou mudou.</p>
        <p><Link className="btn" to="/catalogo">Ver o catálogo</Link></p>
      </section>
    ),
  }
}

export function App() {
  const route = useRoute()
  const { title, view } = resolve(route)
  const { message, setDrawer } = useCart()
  const main = useRef<HTMLElement>(null)
  const lastKey = useRef(route.key)

  useEffect(() => {
    document.title = title ? `${title} | My Dear Flower Shop` : 'My Dear Flower Shop | Flores que levam boas notícias, em Curitiba'
    setDrawer(false)
    if (lastKey.current !== route.key) main.current?.focus({ preventScroll: true })
    lastKey.current = route.key
  }, [route.key, title, setDrawer])

  return (
    <>
      <a className="skip" href="#conteudo" onClick={(e) => { e.preventDefault(); main.current?.focus() }}>Pular para o conteúdo</a>
      <div className="sr-only" role="status" aria-live="polite">{message}</div>
      <Header route={route} />
      <main id="conteudo" ref={main} tabIndex={-1}>{view}</main>
      <Footer />
      <CartDrawer />
    </>
  )
}
