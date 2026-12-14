import { store } from '../data/store'

export function Privacy() {
  return (
    <section className="wrap page-head prose">
      <h1>Política de privacidade</h1>
      <p className="lede">Este site ajuda você a montar um pedido. Ele não tem cadastro, não recebe pagamento e não envia seus dados para um servidor próprio.</p>
      <h2>O que fica no seu aparelho</h2>
      <p>Os itens do carrinho, com tamanhos, quantidades e adicionais, são guardados no armazenamento local do navegador para você não perder a seleção. Remover os itens ou limpar os dados do navegador apaga essa informação.</p>
      <h2>O que não é guardado</h2>
      <p>Mensagens do presente, nome do chaveiro, preferências, bairro e data existem só enquanto a página está aberta. Ao recarregar, eles somem.</p>
      <h2>O que você envia</h2>
      <p>Quando você toca em um botão de WhatsApp, abrimos uma conversa com o texto que você revisou. Nada é enviado sozinho: a mensagem só sai quando você confirma no próprio WhatsApp.</p>
      <h2>Serviços de terceiros</h2>
      <p>O mapa do Google só é carregado se você pedir. WhatsApp, Instagram e Google têm políticas próprias, que valem a partir do momento em que você os abre. Não usamos ferramentas de rastreamento ou publicidade.</p>
      <h2>Dúvidas</h2>
      <p>Fale com a {store.name} pelo WhatsApp {store.phoneLabel} ou na loja, na {store.street}, {store.district}.</p>
    </section>
  )
}
