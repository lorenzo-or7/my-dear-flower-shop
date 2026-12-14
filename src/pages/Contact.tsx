import { Accordion } from '../components/ui'
import { Visit } from '../components/Visit'
import { faq } from '../data/store'

export const Contact = () => (
  <div className="contact">
    <Visit level={1} />
    <section className="wrap faq" aria-labelledby="faq-t">
      <h2 id="faq-t">Antes de pedir</h2>
      <Accordion items={faq} />
    </section>
  </div>
)
