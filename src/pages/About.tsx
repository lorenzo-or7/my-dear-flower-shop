import { Img, Sprig } from '../components/ui'
import { Link } from '../lib/router'

export function About() {
  return (
    <>
      <section className="story">
        <div className="story-t">
          <h1>Somos mensageiros.</h1>
          <p className="lede">Acreditamos que sempre existe uma boa notícia para levar. Na My Dear Flower Shop, escolhemos e combinamos flores com carinho para transformar sentimentos em presentes.</p>
          <p>Notícias a gente lê, comenta, assiste. Quando é para alguém que amamos, dá para fazer melhor: entregar nas mãos, para a pessoa sentir.</p>
        </div>
        <figure className="story-a"><Img name="buque-tulipas-vermelhas" alt="Mão segura um buquê de tulipas vermelhas em papel rosa, com fita My Dear" sizes="(min-width: 900px) 56vw, 100vw" eager /></figure>
      </section>
      <section className="wrap news">
        <figure><Img name="jornal-my-dear" alt="Três buquês embrulhados no jornal My Dear, nos braços de uma pessoa" sizes="(min-width: 900px) 40vw, 92vw" /></figure>
        <div><p>Por isso existe o Jornal My Dear: as flores do dia embrulhadas em boas notícias e mensagens de afeto.</p><Link className="link" to="/produto/jornal-my-dear">Ver o Jornal My Dear</Link></div>
        <figure><Img name="jornal-detalhe" alt="Jornal My Dear aberto, com a manchete There is good news e flores por trás" sizes="320px" /></figure>
      </section>
      <section className="unique">
        <div className="wrap unique-in">
          <figure className="foto"><Img name="arranjo-vaso-vidro" alt="Arranjo em vaso de vidro com rosas brancas e flores pink, ao lado de um cartão" sizes="(min-width: 900px) 42vw, 92vw" /></figure>
          <div>
            <Sprig kind="tulipa" />
            <h2>A natureza nos surpreende todos os dias</h2>
            <p>Cada arranjo tem sua própria identidade. As tonalidades e espécies variam diariamente, e por isso dois buquês nunca saem iguais.</p>
            <p>Se você tem uma referência, mande para a gente. Interpretamos com o máximo de proximidade possível, usando as flores do momento. Só não prometemos uma cópia idêntica.</p>
            <Link className="link" to="/monte">Monte seu presente</Link>
          </div>
        </div>
      </section>
      <section className="louie">
        <div>
          <h2>Nosso pequeno mensageiro</h2>
          <p>Este é o Louie, mascote e parte da equipe. Ele leva as boas notícias muito a sério, principalmente quando elas vêm impressas em jornal.</p>
          <Link className="link" to="/contato">Planejar uma visita à loja</Link>
        </div>
        <figure className="foto l1"><Img name="louie-jornal" alt="Louie, cachorro de pelo caramelo, olha para um jornal enrolado no deck de madeira" sizes="(min-width: 900px) 50vw, 100vw" /></figure>
        <figure className="foto l2"><Img name="louie-jardim" alt="Louie deitado na grama com o jornal já em pedaços" sizes="(min-width: 900px) 32vw, 62vw" /></figure>
      </section>
    </>
  )
}
