# Implantar o Kutt na Cloudflare

O Kutt é um servidor Node.js/Express. Para executá-lo na Cloudflare, use **Workers Containers**; o fluxo de build estático do Pages não executa esse servidor. Workers Containers exige o plano Workers Paid, Docker disponível durante o deploy e um banco acessível pela internet.

O projeto oferece dois backends: PostgreSQL, que é o padrão, e Cloudflare D1, disponível somente no Worker da Cloudflare. Selecione PostgreSQL com `wrangler.jsonc` ou D1 com `wrangler.d1.jsonc`.

## Preparar

1. Para PostgreSQL, crie um banco externo com TLS habilitado e acesso de rede a partir do container. D1 não precisa de uma URL de conexão.
2. Instale e inicie o Docker Desktop.
3. Use Node.js 22 ou superior e autentique o Wrangler:

   ```powershell
   npx wrangler login
   ```

## Configurar PostgreSQL

Crie os secrets do Worker. O Wrangler solicita o valor de cada um:

```powershell
npx wrangler secret put JWT_SECRET
npx wrangler secret put DATABASE_URL
npx wrangler secret put DEFAULT_DOMAIN
```

`DATABASE_URL` é a URL fornecida pelo host PostgreSQL. Exemplo: `postgres://usuario:senha@host:5432/kutt?sslmode=require`. `DEFAULT_DOMAIN` é o host público do Kutt, sem `https://`, como `links.exemplo.com`.

## Configurar Cloudflare D1

1. Crie um banco D1 chamado `kutt` no painel Cloudflare e copie o ID.
2. Abra `wrangler.d1.jsonc` e substitua `REPLACE_WITH_D1_DATABASE_ID` pelo ID copiado.
3. Crie os secrets comuns:

   ```powershell
   npx wrangler secret put JWT_SECRET --config wrangler.d1.jsonc
   npx wrangler secret put DEFAULT_DOMAIN --config wrangler.d1.jsonc
   ```

Não configure `DATABASE_URL` nesse modo. `wrangler.d1.jsonc` define `DATABASE_PROVIDER=cloudflare-d1` e a binding `KUTT_D1`. O Worker encaminha as consultas do container até a binding D1 por um interceptor interno.

## Publicar

Com Docker em execução, escolha um comando conforme o banco:

```powershell
# PostgreSQL
npx wrangler deploy

# Cloudflare D1
npx wrangler deploy --config wrangler.d1.jsonc
```

O Wrangler cria a imagem com o `Dockerfile` e publica o Worker. A primeira inicialização pode levar alguns minutos. O container executa `npm run migrate` antes de iniciar o servidor. Para acompanhar os logs, use o mesmo arquivo Wrangler usado no deploy:

```powershell
# PostgreSQL
npx wrangler tail

# Cloudflare D1
npx wrangler tail --config wrangler.d1.jsonc
```

Depois que o endereço `workers.dev` funcionar, associe um domínio próprio no painel em **Workers & Pages → kutt-cloudflare → Settings → Domains & Routes**. No modo D1, o Worker se chama `kutt-cloudflare-d1`.

## Observação sobre D1

D1 é acessado pela binding do Worker, não por TCP nem por uma connection string. O adaptador do projeto executa cada statement individualmente: transações do Knex não são atômicas em D1, pois a API de binding rejeita comandos de controle de transação. Para cargas com muitas escritas concorrentes ou que dependam de atomicidade entre várias consultas, use PostgreSQL.
