# Sabor Retrô — site + painel com IA

Site de alta conversão para o carrinho de sorvete retrô **Sabor Retrô** e um painel para os donos responderem pedidos de orçamento com ajuda de IA.

- **Site** (`/`): o fundo muda de cor a cada sabor, com cartões de vidro fosco, carrinho em destaque, tipos de festa, pacotes com preço ao vivo, dúvidas, seção do Instagram (@sorvetesaborretro) e o formulário de orçamento em 4 passos.
- **Painel** (`/admin`): todos os pedidos (status, histórico, anotações, edição) e, em cada pedido, a **resposta pronta da IA**: o cálculo do valor + a mensagem personalizada com botões **Copiar** e **Enviar no WhatsApp**.
- **"Configure o preço dos clientes"** (`/admin/precos`): assistente em 7 passos com simulador ao vivo. O que os donos preencherem ali vira a **lei da IA**.

## Testar no computador

```bash
cd saborretro-site
npm install
npm run dev
```

- Site: http://localhost:3000
- Painel: http://localhost:3000/admin, senha **`sorvete`**

No computador os dados ficam num banco local (pasta `.data/`, criada sozinha) com 10 pedidos fictícios para testar.

## Publicar

### 1. Demonstração, sem banco (o jeito mais rápido de mostrar aos donos)

Na Vercel: **Add New → Project**, escolha este repositório e em **Root Directory** coloque `saborretro-site`. Não precisa de nenhuma variável.

Sem banco, o site entra no **modo demonstração**: a senha do painel é **`demo`** e tudo (pedidos, preços) fica salvo no navegador de quem está testando. Dá para fazer um pedido pelo site e ver ele chegar no painel com valor e mensagem prontos.

### 2. Para valer, com banco

1. Crie um banco Postgres. Pela Vercel: **Storage → Create Database → Neon**, ligado ao projeto (a `DATABASE_URL` é criada sozinha). Também serve Neon, Supabase ou outro Postgres.
2. Em **Settings → Environment Variables**, adicione:
   - `ADMIN_PASSWORD`: a senha do painel;
   - `SESSION_SECRET`: um texto aleatório de 32+ caracteres (gere com `openssl rand -base64 32`);
   - `ANTHROPIC_API_KEY` (opcional): para o Claude escrever as mensagens. A chave é criada em console.anthropic.com.
3. Faça um novo deploy. As tabelas são criadas sozinhas no primeiro acesso.
4. Entre no painel e abra **"Configure o preço dos clientes"** antes de responder clientes de verdade.

**Netlify:** em **Base directory** coloque `saborretro-site` (o `netlify.toml` já está pronto). O Netlify DB funciona direto; outro Postgres vai na `DATABASE_URL`.

### Prévia dentro do Claude (sem hospedagem)

```bash
npm run demo:claude
```

Gera em `demo-claude/dist/` uma página única com o site e o painel em modo demonstração (sem login, sem servidor, dados só no navegador e com o selo "Protótipo"), pronta para publicar como artefato no Claude. Ela usa os mesmos componentes do site; o painel abre pelo link "Área do dono" no rodapé.

```bash
npm run demo:claude:retro
```

Gera em `demo-claude/dist-retro/` a mesma prévia em outra paleta, mais retrô (bege de papel antigo, marrom chocolate, caramelo e mostarda). As cores dessa opção ficam só em `demo-claude/retro/`: o site de verdade e a prévia original não mudam.

## Variáveis de ambiente

Nenhuma é obrigatória para testar. Modelo em [`.env.example`](.env.example).

| Variável | Para quê |
| --- | --- |
| `DATABASE_URL` | Postgres. Sem ela: banco local no computador ou modo demonstração na hospedagem. |
| `ADMIN_PASSWORD` | Senha do painel. Sem ela: `sorvete` no computador, `demo` no modo demonstração. |
| `SESSION_SECRET` | Assina o login do painel (32+ caracteres). Obrigatória em produção com banco. |
| `ANTHROPIC_API_KEY` | Liga o Claude. Sem ela, um redator automático escreve as mensagens com as mesmas regras. |
| `MODO_DEMO=1` | Força o modo demonstração mesmo com banco. |
| `CRIAR_EXEMPLOS=1` | Cria os pedidos de exemplo também na hospedagem. |
| `NEXT_PUBLIC_SITE_URL` | Endereço público do site (links de compartilhamento). |

## Como a IA respeita a "lei"

1. **O valor nunca é inventado.** Ele é calculado por código (`lib/precificacao.ts`) só com as regras do painel: faixas de convidados, tipo de festa, pacote, horas extras, deslocamento, fim de semana, alta temporada, sinal etc.
2. **A mensagem** é escrita pelo Claude (com chave) ou pelo redator automático (sem chave), no tom de voz escolhido pelos donos.
3. **Conferência:** se a mensagem citar um valor diferente do cálculo, ou algo proibido pelas regras, ela é refeita. Se ainda assim não bater, entra o redator automático.
4. Cada resposta guarda a versão das regras usada. Se os donos mudarem os preços, o painel avisa e oferece **Atualizar mensagem**.
5. Na hospedagem, o Claude só é usado com `ADMIN_PASSWORD` e `SESSION_SECRET` próprios. Assim, uma demonstração pública nunca gasta os créditos da chave.

## Onde mudar o quê

| O quê | Onde |
| --- | --- |
| WhatsApp, Instagram, e-mail, cidade, sabores, perguntas | `lib/site.ts` |
| Preços, pacotes, taxas, tom de voz da IA | No painel: **Configure o preço dos clientes** |
| Fotos | `public/img` (cartão do Instagram: `public/img/insta`) |
| Cores e efeitos | `app/globals.css` |

> O número de WhatsApp da loja ainda está vazio em `lib/site.ts`. Enquanto estiver vazio, os botões de WhatsApp do site ficam escondidos.

## Estrutura

```
app/(site)/           página pública
app/admin/            painel (login, pedidos, preços)
app/api/              rotas de pedidos, regras e IA
components/site/      seções do site
components/admin/     telas do painel
components/ui/        reading-morph-card.tsx (cartão do Instagram, adaptado do 21st.dev)
demo-claude/          prévia de página única para o Claude (npm run demo:claude)
demo-claude/retro/    paleta da opção em cores retrô (npm run demo:claude:retro)
lib/                  regras de preço, cálculo, mensagens, validação
lib/server/           banco, login, chamada ao Claude
proxy.ts              protege /admin e /api/admin
```

Feito com Next.js 16, React 19, Tailwind CSS 4, Postgres (PGlite no computador) e a API do Claude.
