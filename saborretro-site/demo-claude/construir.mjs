/**
 * Gera a versão de uma página só (site + painel de demonstração) em demo-claude/dist,
 * pronta para abrir dentro do Claude ou em qualquer hospedagem de arquivos estáticos.
 *
 * Uso: npm run demo:claude
 *      npm run demo:claude:retro   (outra opção, em cores retrô bege e marrom, em demo-claude/dist-retro)
 *
 * - Usa os mesmos componentes do app (components/ e lib/), sem servidor: pedidos e preços ficam no navegador.
 * - next/link, next/navigation, next/image e o login são trocados pelos arquivos de demo-claude/substitutos.
 * - Todos os caminhos são relativos (img/…, app.js, app.css), e as telas trocam pela âncora (#painel, #precos…).
 * - Com --retro, as cores vêm de demo-claude/retro (paleta.ts e retro.css); o resto é igual.
 */
import { build } from "esbuild";
import { compile, optimize } from "@tailwindcss/node";
import { Scanner } from "@tailwindcss/oxide";
import { cp, mkdir, readFile, readdir, rm, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const aqui = path.dirname(fileURLToPath(import.meta.url));
const raiz = path.resolve(aqui, "..");
const retro = process.argv.includes("--retro");
const pastaRetro = path.join(aqui, "retro");
const saida = path.join(aqui, retro ? "dist-retro" : "dist");

const TITULO = retro ? "Sabor Retrô · protótipo em cores retrô" : "Sabor Retrô · protótipo do site e do painel";
const BUSCA = retro
  ? "Protótipo interativo do site de um carrinho de sorvete retrô para festas, em tons de bege e marrom, com sabores, pacotes com preço por número de convidados e formulário de orçamento. " +
    "Inclui o painel dos donos com pedidos de exemplo, valor calculado e mensagem pronta para o WhatsApp. " +
    "Visual de sorveteria antiga, cor de papel envelhecido com detalhes em caramelo, chocolate e mostarda."
  : "Protótipo interativo do site de um carrinho de sorvete retrô para festas, com sabores, pacotes com preço por número de convidados e formulário de orçamento. " +
    "Inclui o painel dos donos com pedidos de exemplo, valor calculado e mensagem pronta para o WhatsApp. " +
    "Visual colorido de sorveteria, com fundo que muda a cada sabor.";

await rm(saida, { recursive: true, force: true });
await mkdir(saida, { recursive: true });

/* 1) JavaScript: um arquivo só, com os substitutos das peças do Next.js */
const substituto = (nome) => path.join(aqui, "substitutos", nome);
const trocas = {
  "next/link": substituto("link.tsx"),
  "next/navigation": substituto("navegacao.ts"),
  "next/image": substituto("imagem.tsx"),
  "@/app/admin/login/actions": substituto("acoes.ts"),
  // Na versão retrô, os dados com cores vêm da paleta retrô.
  ...(retro && {
    "@/lib/site": path.join(pastaRetro, "site.ts"),
    "@/lib/cliente/pagina": path.join(pastaRetro, "pagina.ts"),
    "@/lib/pedidos": path.join(pastaRetro, "pedidos.ts"),
  }),
};
const escapar = (t) => t.replace(/[.*+?^${}()|[\]\\/]/g, "\\$&");

await build({
  entryPoints: [path.join(aqui, "main.tsx")],
  outfile: path.join(saida, "app.js"),
  bundle: true,
  minify: true,
  format: "iife",
  platform: "browser",
  target: ["es2020"],
  jsx: "automatic",
  tsconfig: path.join(raiz, "tsconfig.json"),
  define: {
    "process.env.NODE_ENV": '"production"',
    "process.env.NEXT_PUBLIC_SEM_SERVIDOR": '"1"',
  },
  legalComments: "none",
  logLevel: "warning",
  logOverride: { "module-level-directive": "silent" },
  plugins: [
    {
      name: "substitutos",
      setup(b) {
        const filtro = new RegExp(`^(${Object.keys(trocas).map(escapar).join("|")})$`);
        b.onResolve({ filter: filtro }, (a) => ({ path: trocas[a.path] }));
        // O herói importa o motor com caminho relativo: na versão retrô ele recebe as cores retrô.
        if (retro) {
          const heroi = path.join(raiz, "components", "site", "hero", "hero.tsx");
          b.onResolve({ filter: /^\.\/motor$/ }, (a) => (a.importer === heroi ? { path: path.join(pastaRetro, "motor.ts") } : undefined));
        }
      },
    },
  ],
});

// As imagens ficam ao lado da página: "/img/…" vira "img/…".
const arquivoJs = path.join(saida, "app.js");
await writeFile(arquivoJs, (await readFile(arquivoJs, "utf8")).replace(/(["'`])\/img\//g, "$1img/"));

/* 2) CSS: o mesmo Tailwind do site, gerado a partir de app/globals.css */
const entradaCss = path.join(raiz, "app", "globals.css");
const compilador = await compile(await readFile(entradaCss, "utf8"), {
  base: path.dirname(entradaCss),
  from: entradaCss,
  onDependency() {},
});
const fontes = (
  compilador.root === "none" ? [] : compilador.root === null ? [{ base: raiz, pattern: "**/*", negated: false }] : [{ ...compilador.root, negated: false }]
)
  .concat(compilador.sources)
  // a pasta da paleta retrô não tem classes do Tailwind
  .concat({ base: raiz, pattern: "demo-claude/retro/**", negated: true });
const candidatos = new Scanner({ sources: fontes }).scan();
await writeFile(path.join(saida, "app.css"), optimize(compilador.build(candidatos), { minify: true }).code);
if (retro) await writeFile(path.join(saida, "retro.css"), optimize(await readFile(path.join(pastaRetro, "retro.css"), "utf8"), { minify: true }).code);

/* 3) Imagens (a de compartilhamento não é usada aqui) */
await cp(path.join(raiz, "public", "img"), path.join(saida, "img"), { recursive: true, filter: (f) => !f.endsWith("og.jpg") });

/* 4) A página */
const html = `<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${TITULO}</title>
<meta name="claude:search" content="${BUSCA}">
<meta name="theme-color" content="${retro ? "#f2e6d0" : "#fbf5ea"}">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Anton&family=Inter:wght@300..800&family=Yellowtail&display=swap">
<style>:root{--fonte-anton:"Anton";--fonte-inter:"Inter";--fonte-script:"Yellowtail"}</style>
<link rel="stylesheet" href="app.css">${retro ? '\n<link rel="stylesheet" href="retro.css">' : ""}
<script>document.documentElement.classList.add('js');setTimeout(function(){if(!window.__srAnim)document.documentElement.classList.remove('js')},3000)</script>
</head>
<body>
<div id="raiz"><p style="margin:0;padding:42vh 16px 0;text-align:center;font:600 15px/1.5 system-ui,sans-serif;color:#5a4234${retro ? ";background:#f2e6d0;min-height:100vh;box-sizing:border-box" : ""}">Carregando o site…</p></div>
<script src="app.js"></script>
</body>
</html>
`;
await writeFile(path.join(saida, "index.html"), html);

/* Resumo */
async function listar(pasta, base = pasta) {
  const itens = [];
  for (const nome of await readdir(pasta)) {
    const p = path.join(pasta, nome);
    if ((await stat(p)).isDirectory()) itens.push(...(await listar(p, base)));
    else itens.push({ arquivo: path.relative(base, p), kb: Math.round((await stat(p)).size / 1024) });
  }
  return itens;
}
const arquivos = await listar(saida);
for (const a of arquivos) console.log(`${String(a.kb).padStart(6)} KB  ${a.arquivo}`);
console.log(`${arquivos.length} arquivos, ${arquivos.reduce((t, a) => t + a.kb, 0)} KB em ${path.relative(raiz, saida)}/`);
