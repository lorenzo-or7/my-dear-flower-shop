import { useState } from 'react'
import { ProductCard } from '../components/ProductCard'
import { Reviews } from '../components/Reviews'
import { Letter } from '../components/Letter'
import { Img, Sprig, Waves } from '../components/ui'
import { Visit } from '../components/Visit'
import { productById, type Shot } from '../data/catalog'
import { images, type ImageKey } from '../data/images.gen'
import { Link } from '../lib/router'

const set = (k: ImageKey) => images[k].srcs.map(([w, u]) => `${u} ${w}w`).join(', ')

const FEATURED = ['hand-tied', 'jornal-my-dear', 'dear-letter', 'flower-glass']

const shot = (id: string): Shot => {
  const p = productById.get(id)!
  return p.variants[p.variants.length - 1].shot ?? p.shots[0]
}
const GESTURES = [
  { t: 'Dar uma boa notícia', d: 'O Jornal My Dear embrulha as flores do dia em manchetes de afeto.', id: 'jornal-my-dear', shot: shot('jornal-my-dear') },
  { t: 'Escrever sem palavras', d: 'A Dear Letter é uma carta em que as flores são o texto.', id: 'dear-letter', shot: shot('dear-letter') },
  { t: 'Adoçar um aniversário', d: 'A Dear Bag pode ir com macarons e um chaveiro com o nome de quem recebe.', id: 'dear-bag', shot: shot('dear-bag') },
  { t: 'Agradecer por muito tempo', d: 'O cartão postal leva flores desidratadas, que duram mais de um ano.', id: 'cartao-postal', shot: shot('cartao-postal') },
]

export function Home() {
  const [g, setG] = useState(0)
  return (
    <>
      <section className="hero">
        <picture className="hero-img">
          <source media="(max-width: 899px)" srcSet={set('hero-vertical')} sizes="100vw" />
          <img src={images.hero.srcs[2][1]} srcSet={set('hero')} sizes="max(100vw, 182vh)" width={images.hero.w} height={images.hero.h} fetchPriority="high" decoding="sync"
            alt="Mão estende um buquê de rosas, alstroemérias e cravos em papel salmão, com fita My Dear, diante da porta verde da loja" />
        </picture>
        <div className="wrap hero-in">
          <div className="hero-copy">
            <h1><span>Boas notícias</span> <span>florescem.</span></h1>
            <p>Arranjos autorais e presentes feitos com carinho, em Curitiba.</p>
            <div className="actions">
              <Link className="btn light" to="/catalogo">Escolher flores</Link>
              <Link className="link" to="/sobre">Conhecer a história</Link>
            </div>
          </div>
          <div className="postmark" aria-hidden="true">
            <Waves />
            <svg viewBox="0 0 120 120" fill="none" stroke="currentColor" strokeWidth="1.6">
              <circle cx="60" cy="60" r="57" pathLength={1} /><circle cx="60" cy="60" r="37" pathLength={1} />
              <path id="pm" d="M60 105a45 45 0 1 1 .1 0" stroke="none" />
              <text><textPath href="#pm" textLength="268">Juvevê, Curitiba ✻ Boas notícias ✻</textPath></text>
              <g transform="translate(43 37) scale(.36)" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"><path d="M48 112V54M48 98C34 96 26 84 25 66c14 4 22 14 23 32ZM48 104c10-3 18-13 20-29-12 3-19 12-20 29ZM48 54c-12 0-18-9-18-20 0-7 2-13 4-18 4 3 7 6 9 9 1-5 3-9 5-12 2 3 4 7 5 12 2-3 5-6 9-9 2 5 4 11 4 18 0 11-6 20-18 20Z" /></g>
            </svg>
          </div>
        </div>
      </section>

      <section className="manifesto" aria-labelledby="val-t">
        <div className="manifesto-t">
          <h2 id="val-t">Nenhum arranjo sai igual ao outro</h2>
          <ul>
            <li><Sprig kind="rosa" /><div><h3>Flores do dia</h3><p>Espécies e tons acompanham a estação. O que chega bonito hoje é o que vai no seu presente.</p></div></li>
            <li><Sprig kind="tulipa" /><div><h3>Combinadas com carinho</h3><p>Conte a ocasião e as cores de que a pessoa gosta. O ateliê interpreta o pedido.</p></div></li>
            <li><Sprig kind="ramo" /><div><h3>Entregues ou à sua espera</h3><p>De carro em Curitiba e região, ou para retirar no Juvevê. Peça com 24 horas de antecedência.</p></div></li>
          </ul>
        </div>
        <figure className="foto"><Img name="buque-branco-roxo" alt="Buquê de tulipas brancas com flores roxas em papel lavanda" sizes="(min-width: 900px) 46vw, 100vw" /></figure>
      </section>

      <section className="wrap featured" aria-labelledby="feat-t">
        <header><h2 id="feat-t">Para começar a escolher</h2><Link className="link" to="/catalogo">Ver o catálogo completo</Link></header>
        <div className="grid">{FEATURED.map((id) => <ProductCard key={id} p={productById.get(id)!} />)}</div>
      </section>

      <section className="gestures" aria-labelledby="ges-t">
        <div className="wrap gestures-in">
          <h2 id="ges-t">Que notícia você quer levar?</h2>
          <ul>
            {GESTURES.map((x, i) => (
              <li key={x.id} data-on={i === g}>
                <Link to={`/produto/${x.id}`} onMouseEnter={() => setG(i)} onFocus={() => setG(i)}>
                  <Img name={x.shot.img} alt="" className="ges-thumb" sizes="130px" />
                  <h3>{x.t}</h3>
                  <p>{x.d}</p>
                </Link>
              </li>
            ))}
          </ul>
          <figure aria-hidden="true">
            {GESTURES.map((x, i) => <Img key={x.id} name={x.shot.img} alt="" className={i === g ? 'on' : ''} sizes="460px" />)}
          </figure>
        </div>
      </section>

      <section className="atelier" aria-labelledby="ate-t">
        <figure className="foto a1"><Img name="arranjo-branco-verde" alt="Arranjo branco e verde com gérberas e lisianthus em caixa com desenhos de flores" sizes="(min-width: 900px) 48vw, 88vw" /></figure>
        <div className="atelier-t">
          <h2 id="ate-t">Do ateliê, em outras estações</h2>
          <p>Arranjos que já saíram daqui. Servem de inspiração: você manda a referência e nós chegamos o mais perto possível com as flores do dia.</p>
        </div>
        <figure className="foto a2"><Img name="buque-tulipas-rosa-vermelho" alt="Buquê de tulipas vermelhas e pink em papel rosa" sizes="(min-width: 900px) 40vw, 76vw" /></figure>
      </section>

      <section className="letter-band" aria-labelledby="let-t">
        <div className="wrap letter-in">
          <div className="letter-t">
            <h2 id="let-t">Monte seu presente como quem escreve uma carta</h2>
            <p>Escolha o arranjo, acrescente um doce ou uma vela, deixe um recado. No fim, revise tudo e envie pelo WhatsApp.</p>
            <Link className="btn light selo" to="/monte">Montar meu presente</Link>
          </div>
          <Letter />
        </div>
      </section>

      <section className="wrap about-teaser" aria-labelledby="abt-t">
        <figure className="foto b1"><Img name="louie-jardim" alt="Louie, cachorro de pelo caramelo, deitado na grama com pedaços de jornal" sizes="(min-width: 900px) 42vw, 92vw" /></figure>
        <div>
          <h2 id="abt-t">Somos mensageiros.</h2>
          <p className="lede">Acreditamos que sempre existe uma boa notícia para levar. Na My Dear Flower Shop, escolhemos e combinamos flores com carinho para transformar sentimentos em presentes.</p>
          <Link className="link" to="/sobre">Conhecer a My Dear e o Louie</Link>
        </div>
        <figure className="foto b2"><Img name="arranjo-vaso-vidro" alt="Arranjo em vaso de vidro com rosas brancas e flores pink, ao lado de um cartão" sizes="(min-width: 900px) 24vw, 54vw" /></figure>
      </section>

      <Reviews />

      <section className="wrap corp-strip" aria-labelledby="cor-t">
        <Img name="corporativo" alt="Vários buquês pequenos, Dear Letters e caixas de flores preparados para empresas" sizes="(min-width: 900px) 50vw, 92vw" />
        <div>
          <h2 id="cor-t">Para a sua empresa também</h2>
          <p>Aniversários, boas-vindas, contratos fechados. Pequenos gestos de cuidado ajudam a construir relações de confiança.</p>
          <Link className="link" to="/corporativo">Conhecer as parcerias</Link>
        </div>
      </section>

      <Visit />
    </>
  )
}
