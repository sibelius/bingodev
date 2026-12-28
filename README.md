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

O login com X é opcional. Sem as variáveis de `.env.example` o site funciona igual, só esconde o botão

## Compartilhar

- **Compartilhar imagem**: Web Share com o arquivo PNG, onde o navegador suporta. Precisa de HTTPS (ou localhost)
- **Postar no X, sem login**: abre o X com o texto e o link do resultado, que vira um card com a imagem
- **Postar no X, com login**: posta pela API do X com a imagem anexada. Cada post é cobrado na sua conta de Dev do X, por isso o texto não aceita link (post com link custa bem mais). Defina um limite de gasto no console do X

## Login com X

Em https://console.x.com crie um app, ative OAuth 2.0 com tipo **Web App** e permissão **Read and write**. Callback URLs, exatamente assim:

- `http://localhost:3000/api/auth/callback/twitter`
- `https://SEU-DOMINIO/api/auth/callback/twitter`

O login não funciona nos deploys de preview da Vercel, porque cada um tem um endereço diferente

## Editar cartelas

`lib/cards.ts`: cada cartela tem 32 casas e cada pessoa recebe 24. Mudar ou reordenar as casas de uma cartela muda os resultados dela que já foram compartilhados
# bingo-dev
