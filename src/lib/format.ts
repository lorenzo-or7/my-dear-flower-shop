const brl = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })
/** Mantém o espaço inseparável: "R$" nunca se solta do valor na quebra de linha */
export const money = (cents: number) => brl.format(cents / 100)
/** Espaço comum, para o texto do WhatsApp */
export const plain = (s: string) => s.replace(/\u00a0/g, ' ')
export const dateBR = (iso: string) => iso.split('-').reverse().join('/')
