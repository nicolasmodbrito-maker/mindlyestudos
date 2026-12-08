# Studio RR · Renata Ramos Nails

Site institucional com agendamento online e painel administrativo para o Studio RR (Goiânia).

- **Site** (`/`): apresentação, serviços, galeria, depoimento, localização e agendamento online em 3 passos, com WhatsApp como alternativa em todo lugar.
- **Painel** (`/admin`): agenda semanal, agendamentos, clientes com ficha e histórico, serviços, horários, folgas, Google Agenda e notificações no celular. Instalável como app no iPhone e no Android.

Feito com Next.js 16, React 19, Tailwind CSS 4, GSAP + Lenis (animações) e Postgres. Funciona no Netlify e na Vercel.

---

## Rodar no computador

```bash
npm install
npm run dev
```

Abra http://localhost:3000. Sem `DATABASE_URL`, o projeto cria um banco local em `./.data` com os serviços já cadastrados.
O painel fica em http://localhost:3000/admin; em desenvolvimento a senha é `studiorr`.

## Publicar no Netlify

O site tem uma parte que roda no servidor (agendamento, painel, Google Agenda). Por isso **não dá para arrastar a pasta** para o Netlify, como se faz com sites simples. Ele precisa ser ligado ao GitHub, e o Netlify cuida do resto.

1. **Banco de dados.** Crie uma conta gratuita no [Neon](https://neon.tech), crie um projeto na região **AWS US East 2 (Ohio)**, a mesma dos servidores do Netlify (fica mais rápido), e copie a _connection string_ (começa com `postgresql://`).
2. **Ligue o repositório.** No Netlify (no painel novo, abra o app → _Manage_ e use a busca: `repo`, `branch`, `environment`):
   - **Usar o site que já existe** (mantém o endereço atual): abra o site → _Site configuration_ → _Build & deploy_ → _Link repository_ (ou _Manage repository_) → GitHub → `mindlyestudos`.
   - **Ou criar outro site:** _Add new site_ → _Import an existing project_ → GitHub → `mindlyestudos`.
3. **Configurações do build** (na mesma tela):
   - _Branch to deploy_: a branch onde está o código (`main`, se ele já tiver sido juntado nela);
   - _Base directory_, _Build command_ e _Publish directory_: podem ficar em branco ou como o Netlify sugerir. O arquivo `netlify.toml` na raiz do repositório já diz ao Netlify que o site está na pasta `studiorr-site`.
4. **Variáveis de ambiente.** Em _Site configuration_ → _Environment variables_, cadastre as variáveis da tabela abaixo. As três primeiras são obrigatórias. Depois, em _Deploys_ (no painel novo: _Activity_ → _Deploys_), clique em **Trigger deploy**.
5. **Domínio.** Em _Domain management_, aponte `studiorrnails.com.br` (ou use o endereço `.netlify.app` por enquanto).

O resumo diário das 7h30 já está pronto para o Netlify (`netlify/functions/resumo-diario.mts`). Ele só precisa de `CRON_SECRET` e `APP_URL`.

## Publicar na Vercel

1. Entre em vercel.com com a conta do GitHub → **Add New → Project** → importe `mindlyestudos`
   (se ele não aparecer, use _Adjust GitHub App Permissions_ e libere o repositório).
2. Em **Root Directory**, toque em _Edit_ e escolha `studiorr-site`.
3. Em **Environment Variables**, cadastre `ADMIN_PASSWORD` e `SESSION_SECRET` e toque em **Deploy**.
4. Banco: no projeto, **Storage → Create Database → Neon** (plano Free, região sugerida) → _Connect_.
   Depois, em **Deployments**, abra o menu do último deploy e escolha **Redeploy**.

O resumo diário usa o `vercel.json`. Pelas regras da Vercel, o plano grátis (Hobby) é para uso não comercial; para um negócio, o plano indicado é o Pro.

## Variáveis de ambiente

| Variável | Para quê |
| --- | --- |
| `DATABASE_URL` | Banco Postgres (obrigatória) |
| `ADMIN_PASSWORD` | Senha do painel (obrigatória) |
| `SESSION_SECRET` | Segredo com 32+ caracteres: `openssl rand -base64 48` ou um gerador de senhas (obrigatória) |
| `APP_URL` | Endereço do site, ex.: `https://studiorrnails.com.br` |
| `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` | Integração com o Google Agenda |
| `NEXT_PUBLIC_VAPID_PUBLIC_KEY` / `VAPID_PRIVATE_KEY` / `VAPID_SUBJECT` | Notificações no celular |
| `CRON_SECRET` | Protege o resumo diário das 7h30 |

Por segurança, em produção o painel **não abre** sem `ADMIN_PASSWORD` e `SESSION_SECRET`: a senha de teste `studiorr` só funciona no computador.
As tabelas e os serviços são criados sozinhos no primeiro acesso.

## Google Agenda

Cada agendamento vira um evento na agenda da Renata (com lembretes 1 h e 15 min antes). Confirmar, remarcar ou cancelar no painel atualiza o evento.
Opcionalmente, compromissos pessoais da agenda bloqueiam o horário no site.

1. Acesse o [Google Cloud Console](https://console.cloud.google.com/), crie um projeto e ative a **Google Calendar API**.
2. Em **APIs e serviços → Tela de consentimento OAuth**:
   - tipo **Externo**, nome “Studio RR”, e-mail de suporte;
   - escopos `openid`, `email` e `.../auth/calendar.events`;
   - clique em **Publicar app** (status “Em produção”). Em modo “Teste” o Google desconecta a agenda a cada 7 dias.
3. Em **Credenciais → Criar credenciais → ID do cliente OAuth** → _Aplicativo da Web_:
   - URI de redirecionamento autorizado: `https://SEU-DOMINIO/api/google/callback`
     (e `http://localhost:3000/api/google/callback` para testar localmente).
4. Copie o _Client ID_ e o _Client Secret_ para `GOOGLE_CLIENT_ID` e `GOOGLE_CLIENT_SECRET` e faça um novo deploy.
5. No painel, vá em **Configurações → Google Agenda → Conectar**. Como o app não passa pela verificação do Google, aparece o aviso “O Google não verificou este app”: clique em **Avançado → Acessar Studio RR** (é seguro, o app é seu).

**Sem configurar nada:** em Configurações há também um link de **assinatura da agenda** (.ics) que funciona no iPhone e no Google Agenda. Ele só lê, e atualiza a cada poucas horas.

## Notificações no celular

1. Gere as chaves: `npx web-push generate-vapid-keys`.
2. Cadastre `NEXT_PUBLIC_VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY` e `VAPID_SUBJECT` (ex.: `mailto:contato@studiorrnails.com.br`) e faça um novo deploy. A chave pública só passa a valer depois de um novo deploy.
3. No celular, abra o painel:
   - **Android (Chrome):** Configurações → Notificações → “Ativar notificações neste aparelho”.
   - **iPhone (iOS 16.4+):** no Safari, toque em Compartilhar → “Adicionar à Tela de Início”, abra o **Studio RR** pelo ícone e ative as notificações em Configurações.

Avisos enviados: novo agendamento pelo site (na hora) e resumo do dia (terça a sábado, 7h30, que precisa de `CRON_SECRET`).

## Ajustes iniciais

- **Horários.** O site oficial informa Ter–Sex 8h–19h e Sáb 7h–16h, mas o Google Maps mostra Ter–Sex 8h–20h e Sáb 8h–17h. O sistema começa com o horário do site oficial: confirme com a Renata e ajuste em **Configurações → Horário de funcionamento**.
- **Serviços.** As durações são estimativas e os valores estão em branco (“sob consulta”). Ajuste em **Serviços**. A categoria **Depilação** foi incluída e pode ser ocultada se não for oferecida.
- **Agendamento online.** Por padrão, os pedidos do site entram como “Aguardando” até a Renata confirmar. Isso pode ser mudado em **Configurações → Agendamento online**.

## Estrutura

```
app/(site)/        site público
app/admin/         login e painel (protegidos por proxy.ts)
app/api/           agendamento, Google, agenda .ics e cron
components/site/   seções e animações do site
components/admin/  telas do painel
components/ui/     componentes base (incluindo radiant-hero, parallax-scrolling e sneaker-product-hero)
lib/               banco, disponibilidade, Google, notificações, datas (fuso de São Paulo)
public/            fotos otimizadas, ícones, service worker e manifesto do app
```
