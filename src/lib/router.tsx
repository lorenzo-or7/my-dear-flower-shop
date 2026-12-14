import { useSyncExternalStore, type AnchorHTMLAttributes } from 'react'
import { flushSync } from 'react-dom'

// Rotas por hash: em hospedagem estática, atualizar a página nunca dá 404.

export interface Route { path: string; parts: string[]; query: URLSearchParams; key: string }

const read = () => location.hash.replace(/^#/, '') || '/'
const listeners = new Set<() => void>()
const scrolls = new Map<string, number>()
let current = read()
let toTop = false

addEventListener('hashchange', () => {
  const next = read()
  if (!next.startsWith('/')) return // âncoras internas
  if (next === current) return
  const apply = () => {
    current = next
    flushSync(() => listeners.forEach((l) => l()))
    scrollTo({ top: toTop ? 0 : (scrolls.get(next) ?? 0), behavior: 'instant' })
    toTop = false
  }
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
  if (document.startViewTransition && !calm && document.visibilityState === 'visible') {
    // Navegação rápida interrompe a transição anterior; isso não é erro
    const t = document.startViewTransition(apply)
    t.ready.catch(() => {})
    t.finished.catch(() => {})
  } else apply()
})
history.scrollRestoration = 'manual'
addEventListener('scroll', () => scrolls.set(current, scrollY), { passive: true })

export function navigate(to: string) {
  toTop = true
  if (read() === to) {
    toTop = false
    scrollTo({ top: 0 })
  } else location.hash = to
}

export function useRoute(): Route {
  const key = useSyncExternalStore((l) => (listeners.add(l), () => listeners.delete(l)), () => current)
  const [path, qs] = key.split('?')
  return { path, parts: path.split('/').filter(Boolean), query: new URLSearchParams(qs), key }
}

export function Link({ to, onClick, ...rest }: { to: string } & AnchorHTMLAttributes<HTMLAnchorElement>) {
  return (
    <a
      href={`#${to}`}
      onClick={(e) => {
        onClick?.(e)
        if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return
        e.preventDefault()
        navigate(to)
      }}
      {...rest}
    />
  )
}
