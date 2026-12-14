import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './styles/tokens.css'
import './styles/base.css'
import './styles/layout.css'
import './styles/home.css'
import './styles/shop.css'
import './styles/bench.css'
import { App } from './App'
import { CartProvider } from './state/cart-context'

// Estados iniciais "escondidos" só existem com esta classe: sem JS ou com
// movimento reduzido, tudo nasce visível.
if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  document.documentElement.classList.add('motion')
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <CartProvider>
      <App />
    </CartProvider>
  </StrictMode>,
)
