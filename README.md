# Bingo Dev

30 cartelas de bingo pra Dev, founder e brasileiro. Escolha uma, marque o que já aconteceu com você e compartilhe a imagem

Next.js, sem banco de dados: a cartela sorteada e as marcações cabem no link (`/r/<cartela>/<código>`)

## Rodar

```sh
pnpm install
pnpm dev        # http://localhost:3000
pnpm test
pnpm typecheck
```

## Compartilhar

**Postar no X** abre o X com o texto e o link `/r/<cartela>/<código>`. O X lê a `og:image` dessa página e mostra a cartela marcada. Não tem login nem API do X

O endereço do site fica em `lib/site.ts`. Tem que ser o domínio final, sem redirect, senão o card pode sair sem imagem

## Mandar uma cartela

[Preencha o formulário](https://github.com/sibelius/bingodev/issues/new?template=cartela.yml) ou abra um PR em `lib/cards.ts`

## App (PWA)

Dá pra instalar no celular e no computador. `public/sw.js` guarda as cartelas pra jogar sem internet, só no build de produção

## Editar cartelas

`lib/cards.ts`: cada cartela tem 32 casas e cada pessoa recebe 24. Mudar ou reordenar as casas de uma cartela muda os resultados dela que já foram compartilhados
