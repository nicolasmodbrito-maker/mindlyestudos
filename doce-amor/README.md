# Doce Amor · prévia do site

Esta é a prévia comercial do site da **Doce Amor Cestas de Café e Presentes** (Goiânia – GO). Ela abre no celular e no computador, sem login e sem instalar nada.

| Pasta / arquivo | Para que serve |
|---|---|
| `site-pronto/` | O site já montado: é a pasta que você publica. |
| `src/` | Código-fonte em React, TypeScript e Tailwind. Os componentes seguem o padrão shadcn e ficam em `src/components/ui`. |
| `netlify.toml` | Configuração que a Netlify usa para montar o site direto do GitHub. |

---

## 1. Caminho mais rápido: link pronto em 2 minutos (Netlify Drop)

1. **Tenha a pasta `site-pronto` no computador.** Há duas formas:
   - descompacte o arquivo `doce-amor-site.zip`;
   - ou, no GitHub, clique em **Code → Download ZIP**, descompacte e abra `doce-amor/site-pronto`.
2. **Entre em netlify.com com uma conta grátis.** Dá para entrar com Google ou GitHub.
   Faça o login **antes** de arrastar a pasta. Sem conta, o link fica protegido por senha e é apagado pouco tempo depois.
3. **Publique.** Abra **app.netlify.com/drop** e arraste a pasta `site-pronto` inteira para a página.
4. **Troque o nome.** O site entra no ar em segundos, com um nome aleatório. Vá em **Project configuration → Change project name** e escreva `cestas-doceamor`.
5. **Pronto.** O link fica assim: **https://cestas-doceamor.netlify.app**

> **Se o nome `cestas-doceamor` já estiver em uso**, escolha outro, por exemplo `doceamor-goiania`. A foto de prévia do WhatsApp continua apontando para o nome antigo, então ajuste o arquivo:
> 1. Abra `site-pronto/index.html` num editor de texto (o Bloco de Notas serve).
> 2. Troque `https://cestas-doceamor.netlify.app` pelo seu endereço novo e salve.
> 3. Na aba **Deploys** do projeto, arraste a pasta de novo.

## 2. Caminho automático (Netlify ligada ao GitHub)

Este caminho compensa se você for fazer ajustes depois. Cada alteração enviada ao GitHub atualiza o link sozinha, e a foto de prévia sempre usa o endereço certo.

1. Na Netlify, vá em **Add new project → Import an existing project → GitHub** e escolha o repositório `mindlyestudos`.
2. Preencha os campos:
   - **Branch to deploy:** `claude/doce-amor-website-u0drkm` (ou `main`, se você juntar este trabalho na `main`).
   - **Base directory:** `doce-amor`.
   - **Build command** e **Publish directory** já vêm do `netlify.toml` (`npm run build` e `dist`).
3. Clique em **Deploy**.
4. Troque o nome do projeto para `cestas-doceamor`.
5. Clique uma vez em **Deploys → Trigger deploy**, para a foto de prévia passar a usar o endereço novo.

### Outras opções

- **Vercel:** importe o repositório com **Root Directory** = `doce-amor`. Publique pelo branch de produção, que por padrão é a `main`. Os outros branches ficam protegidos por login da Vercel, e a cliente não conseguiria abrir o link.
- **GitHub Pages:** só funciona com o repositório público, e o endereço fica `seu-usuario.github.io/...`. Para uma prévia, a Netlify dá um link mais limpo.

---

## 3. Como mandar para a cliente

**Teste antes.** Cole o link numa conversa sua no WhatsApp, por exemplo em "Conversar comigo mesmo", e confira se o card aparece com foto, título e descrição. O WhatsApp guarda esse card por um tempo: se você mudar algo depois, o card antigo pode continuar aparecendo.

Mensagem sugerida:

> Oi! Preparei uma prévia do novo site da Doce Amor para você ver como ficaria 💛
> https://cestas-doceamor.netlify.app
>
> Dá para navegar pelo catálogo, montar uma cesta com cartão personalizado e ver como o pedido chega no WhatsApp. Abre direto no celular.
>
> E esta é a área da loja, onde você acompanharia os pedidos:
> https://cestas-doceamor.netlify.app/#/painel (PIN 1234)

---

## 4. O que é real e o que é demonstração

- **Pedidos:** o botão final abre o WhatsApp **da loja**, (61) 99451-4711, com o pedido já escrito.
  - Ao testar, **não toque em enviar**, senão a mensagem chega para ela de verdade.
  - Se a própria cliente testar no celular dela, o pedido abre numa conversa com ela mesma.
- **Catálogo:** cestas, itens e preços vêm do catálogo do WhatsApp da loja. As cestas sob encomenda aparecem como "sob consulta".
- **Painel (`#/painel`):**
  - Nesta prévia, os pedidos ficam salvos no próprio navegador. Eles só aparecem no painel quando o site e o painel estão abertos no mesmo aparelho e no mesmo navegador.
  - Os pedidos de exemplo vêm marcados como "Exemplo".
  - Preços e disponibilidade alterados no painel valem só naquele navegador.
  - No site definitivo, os pedidos chegam ao painel em qualquer aparelho, com aviso no celular. Para isso é preciso um servidor com banco de dados.
- **Avaliações:** a nota 5,0 e as 16 avaliações são as do perfil da loja no Google. Os quatro destaques da seção (atendimento, qualidade, preço justo e clientes fiéis) foram escritos para a prévia, e o botão leva às avaliações reais. Confira esses destaques com as avaliações dela, ou troque por trechos reais com a autorização dos clientes.
- **Busca no Google:** a prévia não aparece no Google, porque está marcada como `noindex`. No site definitivo, remova a linha `robots` do `index.html` e o arquivo `public/robots.txt`.

---

## 5. Para editar e gerar de novo

```bash
cd doce-amor
npm install
npm run dev      # abre em http://localhost:5173
npm run build    # gera a pasta dist/
```

Para gerar a pasta pronta com outro endereço:

```bash
SITE_URL=https://seu-endereco.netlify.app npm run build
rm -rf site-pronto && cp -r dist site-pronto
```

No Windows (PowerShell), a primeira linha fica assim: `$env:SITE_URL="https://seu-endereco.netlify.app"; npm run build`.

Onde mudar cada coisa:

| O quê | Arquivo |
|---|---|
| Cestas, itens, preços, ocasiões, adicionais e frases prontas do cartão | `src/data/catalog.ts` |
| Modelos de cartão | `src/data/cards.ts` |
| Telefone, endereço, horário, redes sociais e destaques das avaliações | `src/data/store-info.ts` |
| PIN do painel | `src/panel/panel.tsx` |
| Fotos das cestas | `src/assets/products/` |
