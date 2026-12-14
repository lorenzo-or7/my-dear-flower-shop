import { categories } from '../data/catalog'
import { hoursTable, store, waLink } from '../data/store'
import { Link } from '../lib/router'
import { Img, Sprig } from './ui'

export function Footer() {
  return (
    <footer className="footer">
      <div className="wrap footer-grid">
        <div className="footer-brand">
          <Img name="logo" alt="My Dear Flower Shop" sizes="240px" />
          <p>Levar boas notícias através das flores.</p>
          <Sprig kind="ramo" />
        </div>
        <div className="footer-links">
        <nav className="footer-nav" aria-labelledby="ft-nav">
          <h2 id="ft-nav">Navegue</h2>
          <ul>
            {[['/catalogo', 'Catálogo'], ['/monte', 'Monte seu presente'], ['/sobre', 'Sobre a My Dear'], ['/corporativo', 'Corporativo'], ['/contato', 'Contato e dúvidas']].map(([to, l]) => (
              <li key={to}><Link to={to}>{l}</Link></li>
            ))}
          </ul>
        </nav>
        <nav className="footer-nav footer-cats" aria-labelledby="ft-cat">
          <h2 id="ft-cat">Categorias</h2>
          <ul>{categories.slice(1).map((c) => <li key={c.id}><Link to={`/catalogo?c=${c.id}`}>{c.name}</Link></li>)}</ul>
        </nav>
        </div>
        <dl className="footer-info">
          <div><dt>Visite</dt><dd><a href={store.maps} target="_blank" rel="noopener noreferrer">{store.street}<br />{store.district}</a></dd></div>
          <div><dt>Horários</dt><dd>{hoursTable.map((h) => <span key={h.days} className="hr"><span>{h.days}</span><span>{h.time}</span></span>)}</dd></div>
        </dl>
        <dl className="footer-info">
          <div><dt>Fale com a loja</dt><dd><a href={waLink()} target="_blank" rel="noopener noreferrer">WhatsApp {store.phoneLabel}</a><br /><a href={store.instagram} target="_blank" rel="noopener noreferrer">Instagram @mydearflowershop</a></dd></div>
          <div><dt>Entrega e retirada</dt><dd>De carro em Curitiba e região, com taxa conforme o endereço, ou retirada na loja.</dd></div>
          <div><dt>Pagamento</dt><dd>{store.payment}.</dd></div>
        </dl>
      </div>
      <div className="footer-end">
        <div className="wrap">
          <p>© {new Date().getFullYear()} <span className="nb">{store.name}</span>. <Link to="/privacidade">Política de privacidade</Link></p>
          <a className="or7" href="https://lorenzo-or7.github.io/" target="_blank" rel="noopener noreferrer">
            <Img name="or7" alt="Idealizado e desenvolvido por Lorenzo Orsetti, OR7" sizes="280px" />
          </a>
        </div>
      </div>
    </footer>
  )
}
