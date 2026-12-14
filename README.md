# My Dear Flower Shop

Site da My Dear Flower Shop (Juvevê, Curitiba), em versão de apresentação. React, TypeScript e Vite, sem backend: o pedido é montado no site e termina em uma conversa no WhatsApp.

## Rodar

Precisa de Node 22.12 ou mais novo (ou 24).

```bash
npm install
npm run dev        # desenvolvimento
npm run build      # confere os tipos e gera dist/
npm run preview    # abre o dist/ localmente
npm test           # regras de preço, carrinho, filtros e mensagem
npm run images     # refaz public/img a partir de assets-source/
```

## Onde mexer

| O quê | Onde |
| --- | --- |
| Preços, tamanhos, versões e adicionais | `src/data/catalog.ts` (valores em centavos) |
| Endereço, WhatsApp, horários, avaliações, crédito | `src/data/store.ts` |
| Cores, fontes e espaços | `src/styles/tokens.css` |
| Peças da prévia do Monte seu presente | `src/data/scene.ts` (tamanho e posição) |
| Recortes e retoques das fotos | `scripts/cutouts.mjs`, `scripts/retouch.mjs`, `scripts/pieces.mjs`, `scripts/photo.mjs` |
| Fotos originais | `assets-source/`, depois `npm run images` |

O catálogo alimenta todas as páginas, o carrinho e a mensagem. Basta mudar o preço em um lugar.

O carrinho fica no `localStorage` do navegador, só com produto, versão, quantidade e adicionais. Mensagens, nomes, bairro e data somem ao fechar ou recarregar a página.

## Publicar no GitHub Pages

Só depois da aprovação da loja.

1. Em `.env`, preencha `VITE_SITE_URL` com o endereço final, com barra no fim. Ele completa a imagem de compartilhamento.
2. Em `index.html`, troque a tag `robots` de `noindex` para `index, follow`.
3. Rode `npm test` e `npm run build`.
4. Publique o conteúdo de `dist/`.

Os caminhos são relativos, então funciona em domínio próprio ou em subpasta. As páginas usam `#/`, por isso recarregar nunca dá 404. Em troca, o Google tende a tratar o site como uma página só.

## Imagens e retoques

As fotos em `assets-source/fotos-v3/` são imagens de referência recriadas a partir dos produtos. As fichas dos produtos, a página Corporativo e a prévia do Monte avisam que são ilustrativas. Retoques feitos por script:

- Início: a porta verde foi estendida para a direita, para o texto ter fundo.
- Conjuntos 01 a 04: o número impresso no PDF foi coberto com o próprio fundo.
- Flower Glass e Hand Tied: letras sem sentido foram apagadas da embalagem e das fitas.
- Dear Bag, só na prévia do Monte seu presente: base e alça cortadas pela foto foram completadas.
- Velas, macarons, Beneditos, sacola, cartão postal e conjuntos da prévia são ilustrações, montadas com a marca e as flores da loja.

A foto do jornal aberto não é usada: o texto impresso nela cita outra cidade e outra marca.

## Confirmar com a loja antes de publicar

- [ ] Preços, tamanhos e o que acompanha cada conjunto
- [ ] Horários (há material antigo da loja com horários diferentes)
- [ ] Disponibilidade, prazo de 24 horas, área e taxa de entrega, parcelamento
- [ ] WhatsApp, endereço e ponto no mapa
- [ ] Nota e número de avaliações do Google, que mudam com o tempo
- [ ] Autorização de uso das fotos e dos depoimentos
- [ ] Imagens de referência da V3: se representam bem os produtos
- [ ] Fotos em alta dos cinco tamanhos do Hand Tied, dos conjuntos, das velas e dos mimos, que ainda vêm do PDF
- [ ] Foto do interior da loja, se quiserem incluir
- [ ] Texto da página de privacidade
