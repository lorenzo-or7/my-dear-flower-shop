export const store = {
  name: 'My Dear Flower Shop',
  street: 'Rua Dr. Goulin, 1275',
  district: 'Juvevê, Curitiba/PR',
  phoneLabel: '(41) 99892-0050',
  phone: '5541998920050',
  instagram: 'https://www.instagram.com/mydearflowershop/',
  maps: 'https://www.google.com/maps/search/?api=1&query=My%20Dear%20Flower%20Shop%20Rua%20Dr.%20Goulin%201275%20Curitiba',
  route: 'https://www.google.com/maps/dir/?api=1&destination=Rua%20Dr.%20Goulin%2C%201275%2C%20Juvev%C3%AA%2C%20Curitiba%2C%20PR',
  embed: 'https://www.google.com/maps?q=My%20Dear%20Flower%20Shop%2C%20Rua%20Dr.%20Goulin%2C%201275%2C%20Juvev%C3%AA%2C%20Curitiba%2C%20PR&hl=pt-BR&z=16&output=embed',
  payment: 'Dinheiro, transferência, depósito, PIX ou cartão de crédito em até 3x sem juros',
  /** Captura fornecida pela empresa; atualizar antes de publicar */
  rating: { value: '5,0', count: 493 },
}
export const waLink = (text?: string) => `https://wa.me/${store.phone}${text ? `?text=${encodeURIComponent(text)}` : ''}`

/** Índice = dia da semana (0 = domingo), em minutos. Quadro de horários adotado no protótipo. */
export const hours: ([number, number] | null)[] = [
  null, [570, 1080], [570, 1080], [570, 1080], [570, 1020], [600, 1080], [570, 780],
]
export const hoursTable = [
  { days: 'Segunda a quarta', time: '9h30 às 18h', idx: [1, 2, 3] },
  { days: 'Quinta', time: '9h30 às 17h', idx: [4] },
  { days: 'Sexta', time: '10h às 18h', idx: [5] },
  { days: 'Sábado', time: '9h30 às 13h', idx: [6] },
  { days: 'Domingo', time: 'Fechado', idx: [0] },
]

export const reviews: { name: string; text: string; stars?: 5 }[] = [
  { name: 'Carolina Gubert', stars: 5, text: 'Uma forma delicada e perfeita para presentear em ocasiões especiais! Encomendei como presente para minha sobrinha que está completando 15 anos hoje e ela amou! As fotos são da loja, que me enviou para ver como tinha ficado. Simplesmente perfeito! <3' },
  // Tiago: a captura não mostra as estrelas individuais, por isso a nota não é exibida
  { name: 'Tiago Sapia', text: 'Produtos realmente de ótima qualidade, bom gosto e refinados! Atendimento espetacular e que faz total diferença!' },
  { name: 'Camila Adami Martins', stars: 5, text: 'Cada produto possui uma delicadeza única. Ótima opção para gente presentear aqueles que são especiais para nós. Do atendimento a entrega, fui muito bem atendida.' },
  { name: 'Cellyne Caponi', stars: 5, text: 'São muito atenciosos e rápidos, além do lindo trabalho. Ganharam uma cliente♥️' },
  { name: 'Amanda Guglielmini', stars: 5, text: 'Atendimento excelente desde o orçamento até a entrega, comprei um kit de presente para uma amiga e ela amou! Super delicado, cheiroso, tudo feito com muito capricho! Recomendo demais!' },
  { name: 'Raquel Abilski', stars: 5, text: 'Excelente desde os produtos até o atendimento, tudo feito com muito amor e capricho! Obrigada a equipe. Super recomendo' },
  { name: 'Aline Altrão', stars: 5, text: 'ótima opção de presente com lindas flores, todas muito bem cuidadas. As meninas são super atenciosas, eu amo comprar nessa loja. Super recomendo!!' },
]

export const faq: { q: string; a: string }[] = [
  { q: 'Com quanto tempo de antecedência devo pedir?', a: 'Normalmente 24 horas, para entrega ou retirada. Pedidos feitos até as 15h podem ser entregues no mesmo dia, se houver flores e espaço na agenda. Depois das 15h, consulte pelo WhatsApp.' },
  { q: 'Posso escolher as flores e as cores?', a: 'As flores são selecionadas conforme a estação. Conte sua preferência e chegamos o mais perto possível. Para uma cor ou espécie fora das opções do dia, peça com uma semana de antecedência; depende dos produtores. Girassóis, orquídeas e rosas importadas, por exemplo, têm prazo e valor sob consulta.' },
  { q: 'O arranjo fica igual ao da foto?', a: 'Cada arranjo é único. Tons e espécies variam todos os dias, e as referências são interpretadas com o máximo de proximidade possível, sem reprodução idêntica.' },
  { q: 'Onde vocês entregam e quanto custa?', a: 'Entregamos de carro em Curitiba e região. A taxa depende do endereço e é informada na conversa. Também dá para retirar na loja, no Juvevê.' },
  { q: 'Dá para comprar direto na loja?', a: 'Sim. Arranjos desidratados, velas aromáticas e outros pequenos presentes podem estar disponíveis a pronta-entrega. Flores frescas pedem encomenda.' },
  { q: 'Quais são as formas de pagamento?', a: 'Dinheiro, transferência, depósito, PIX ou cartão de crédito em até 3x sem juros. O pagamento é combinado com a loja, não aqui no site.' },
]
