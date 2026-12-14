import { hours } from '../data/store'

const DAYS = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado']
const h = (m: number) => `${Math.floor(m / 60)}h${m % 60 ? String(m % 60).padStart(2, '0') : ''}`

function nowInCuritiba(date: Date) {
  const p = Object.fromEntries(
    new Intl.DateTimeFormat('en-US', { timeZone: 'America/Sao_Paulo', weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
      .formatToParts(date).map((x) => [x.type, x.value]),
  )
  return { day: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(p.weekday), min: +p.hour * 60 + +p.minute }
}

export function storeStatus(date = new Date()) {
  const { day, min } = nowInCuritiba(date)
  const today = hours[day]
  if (today && min >= today[0] && min < today[1]) return { open: true, day, label: `Aberta agora, até ${h(today[1])}` }
  for (let i = today && min < today[0] ? 0 : 1; i <= 7; i++) {
    const d = (day + i) % 7
    const slot = hours[d]
    if (slot) return { open: false, day, label: `Fechada agora. Abre ${i === 0 ? 'hoje' : i === 1 ? 'amanhã' : DAYS[d]} às ${h(slot[0])}` }
  }
  return { open: false, day, label: 'Fechada agora' }
}
/** Hoje em Curitiba, AAAA-MM-DD */
export const todayISO = (d = new Date()) => new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo' }).format(d)
