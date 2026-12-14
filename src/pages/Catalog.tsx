import { useState } from 'react'
import { ProductCard } from '../components/ProductCard'
import { Icon, Img } from '../components/ui'
import { categories, filterProducts, priceBands } from '../data/catalog'
import { Link } from '../lib/router'

export function Catalog({ initial }: { initial: string | null }) {
  const [category, setCategory] = useState(categories.some((c) => c.id === initial) ? initial! : 'todos')
  const [query, setQuery] = useState('')
  const [band, setBand] = useState('todas')
  const list = filterProducts({ category, query, band })
  const clean = () => { setCategory('todos'); setQuery(''); setBand('todas') }

  return (
    <div className="wrap catalog">
      <header className="page-head">
        <h1>Catálogo</h1>
        <p className="lede">Flores e cores mudam com a estação. Valores e disponibilidade sujeitos à confirmação pelo WhatsApp.</p>
      </header>
      <aside className="filters" aria-label="Filtros do catálogo">
        <div className="cats" role="group" aria-label="Categorias">
          {categories.map((c) => (
            <button key={c.id} type="button" aria-pressed={category === c.id} onClick={() => setCategory(c.id)}>{c.name}</button>
          ))}
        </div>
        <div className="filter-fields">
          <label className="field search"><span>Buscar</span>
            <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Ex.: vela, carta" />
            <Icon name="search" size={18} />
          </label>
          <label className="field"><span>Faixa de preço</span>
            <select value={band} onChange={(e) => setBand(e.target.value)}>
              {priceBands.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
            </select>
          </label>
        </div>
      </aside>
      <section className="results" aria-label="Produtos">
        <p className="count" role="status">{list.length === 0 ? 'Nada encontrado' : list.length === 1 ? '1 opção' : `${list.length} opções`}</p>
        {list.length ? (
          <div className="grid" key={`${category}${band}`}>{list.map((p) => <ProductCard key={p.id} p={p} />)}</div>
        ) : (
          <div className="none">
            <p className="empty-t">Nenhum presente combina com esses filtros.</p>
            <p>Tente outra palavra ou faixa de preço, ou descreva o que você imaginou.</p>
            <div className="actions"><button type="button" className="btn" onClick={clean}>Limpar filtros</button><Link className="link" to="/monte">Pedir algo sob medida</Link></div>
          </div>
        )}
      </section>
      <aside className="catalog-note">
        <div className="cn-bloom" aria-hidden="true"><Img name="c-hand-tied" alt="" /></div>
        <div>
          <h2>Imaginou outra combinação?</h2>
          <p>Monte com os itens do catálogo ou descreva o que você quer e receba um orçamento.</p>
          <Link className="btn light" to="/monte">Monte seu presente</Link>
        </div>
      </aside>
    </div>
  )
}
