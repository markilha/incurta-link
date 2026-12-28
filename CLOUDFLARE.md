# Implantar o Kutt na Cloudflare

O Kutt é um servidor Node.js/Express. Para executá-lo na Cloudflare, use **Workers Containers**; o fluxo de build estático do Pages não executa esse servidor. Workers Containers exige o plano Workers Paid, Docker disponível durante o deploy e um PostgreSQL acessível pela internet.

## Preparar

1. Crie um banco PostgreSQL externo com TLS habilitado e acesso de rede a partir do container.
2. Instale e inicie o Docker Desktop.
3. Use Node.js 22 ou superior e autentique o Wrangler:

   ```powershell
   npx wrangler login
   ```

## Configurar secrets

Na raiz do repositório, defina os secrets. O Wrangler solicita o valor de cada um:

```powershell
npx wrangler secret put JWT_SECRET
npx wrangler secret put DATABASE_URL
npx wrangler secret put DEFAULT_DOMAIN
```

- `JWT_SECRET`: uma chave longa e aleatória.
- `DATABASE_URL`: a URL fornecida pelo host PostgreSQL. Exemplo: `postgres://usuario:senha@host:5432/kutt?sslmode=require`.
- `DEFAULT_DOMAIN`: o host público do Kutt, sem `https://`, como `links.exemplo.com`.

Se ainda não souber o endereço `workers.dev`, faça o primeiro deploy sem enviar tráfego, copie o endereço impresso pelo Wrangler, defina `DEFAULT_DOMAIN` e só então abra o site. O container recebe os secrets quando inicia.

## Publicar

No diretório raiz, com o Docker em execução:

```powershell
npx wrangler deploy
```

O Wrangler cria a imagem com o `Dockerfile` e publica o Worker `kutt-cloudflare`. A primeira inicialização pode levar alguns minutos. O container executa `npm run migrate` antes de iniciar o servidor.

Para acompanhar os logs do Worker:

```powershell
npx wrangler tail
```

Depois que o endereço `workers.dev` funcionar, você pode associar um domínio próprio no painel Cloudflare em **Workers & Pages → kutt-cloudflare → Settings → Domains & Routes**. Se trocar `DEFAULT_DOMAIN`, o container em execução pode precisar reiniciar para ler o novo secret.

## Configuração do projeto

O `wrangler.jsonc` declara o Durable Object e a imagem do container; `cloudflare-worker.js` encaminha os requests e passa `DATABASE_URL` e os demais settings permitidos ao processo Node.js. O armazenamento SQLite declarado no binding é usado internamente pelo Durable Object da Cloudflare; os dados do Kutt ficam no PostgreSQL configurado por `DATABASE_URL`.

O projeto usa a política `durable_object` para iniciar o container sob demanda. Essa política está em beta público na documentação atual da Cloudflare.
