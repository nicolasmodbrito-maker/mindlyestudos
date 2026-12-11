/* eslint-disable @typescript-eslint/no-explicit-any */
/**
 * Motor do efeito "sabores" (herói da página).
 * Portado do arquivo de referência enviado pelo cliente: cada sabor é uma tela cheia,
 * a troca acontece com uma onda de sorvete derretido (clip-path + canvas), palavras
 * gigantes, ingredientes que "explodem" para fora, selo de temperatura e índice.
 * Mudanças em relação ao original: tudo fica dentro do elemento raiz (sem variáveis
 * globais), usa as fotos reais dos cones e devolve uma função de limpeza (React).
 */
import { ING, hashStr, mix, rgba, rng } from "./ingredientes";

export interface SaborHero {
  id: string;
  nome: string;
  palavra1: string;
  palavra2: string;
  fundo: string;
  fundo2?: string;
  corPalavras?: string;
  corTexto?: string;
  raios?: boolean;
  selo?: string;
  olho?: string;
  titulo: string[];
  descricao?: string;
  detalhes?: string[];
  botao?: { texto: string; link: string };
  imagem: string;
  inclinacao?: number;
  ingredientes: (string | { tipo: string; cor?: string })[];
}

export interface ConfigHero {
  marca: string;
  encaixarNaRolagem: boolean;
  corInicial: string;
  textoSelo: string;
  dicaRolagem: string;
  palavraSabor: string;
  granulado: boolean;
  inclinacaoSorvete: number;
  tempos: {
    onda: number;
    palavras: number;
    palavrasDur: number;
    sorvete: number;
    sorveteDur: number;
    ingredientes: number;
    ingredientesDur: number;
    texto: number;
  };
}

export interface OpcoesHero {
  config: ConfigHero;
  sabores: SaborHero[];
  aoEscolherSabor?: (id: string) => void;
  aoTrocarSabor?: (i: number) => void;
}

type El = HTMLElement & Record<string, any>;

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));

/* ---------- Curvas de aceleração ---------- */
function bezier(x1: number, y1: number, x2: number, y2: number) {
  const cx = 3 * x1, bx = 3 * (x2 - x1) - cx, ax = 1 - cx - bx;
  const cy = 3 * y1, by = 3 * (y2 - y1) - cy, ay = 1 - cy - by;
  const sx = (t: number) => ((ax * t + bx) * t + cx) * t;
  const sy = (t: number) => ((ay * t + by) * t + cy) * t;
  const dx = (t: number) => (3 * ax * t + 2 * bx) * t + cx;
  return (x: number) => {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    let t = x;
    for (let i = 0; i < 8; i++) {
      const e = sx(t) - x;
      if (Math.abs(e) < 1e-5) return sy(t);
      const d = dx(t);
      if (Math.abs(d) < 1e-6) break;
      t -= e / d;
    }
    let lo = 0, hi = 1;
    t = x;
    for (let i = 0; i < 24; i++) {
      if (sx(t) < x) lo = t;
      else hi = t;
      t = (lo + hi) / 2;
    }
    return sy(t);
  };
}
const E = {
  linear: (t: number) => t,
  saida: bezier(0.16, 1, 0.3, 1),
  meio: bezier(0.76, 0, 0.24, 1),
  liquido: bezier(0.56, 0.04, 0.3, 1),
  entrar: bezier(0.5, 0, 0.75, 0),
  mola: (t: number) => {
    const c1 = 1.25, c3 = c1 + 1;
    return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
  },
};

/* Caminho suave (Catmull-Rom → Bézier) */
function suave(pts: number[][], fechado = true, f = 1) {
  const n = pts.length;
  if (n < 2) return "";
  const P = (i: number) => (fechado ? pts[(i + n) % n] : pts[Math.max(0, Math.min(n - 1, i))]);
  let d = `M${pts[0][0].toFixed(1)},${pts[0][1].toFixed(1)}`;
  const lim = fechado ? n : n - 1;
  for (let i = 0; i < lim; i++) {
    const p0 = P(i - 1), p1 = P(i), p2 = P(i + 1), p3 = P(i + 2);
    d += `C${(p1[0] + ((p2[0] - p0[0]) / 6) * f).toFixed(1)},${(p1[1] + ((p2[1] - p0[1]) / 6) * f).toFixed(1)} ${(p2[0] - ((p3[0] - p1[0]) / 6) * f).toFixed(1)},${(p2[1] - ((p3[1] - p1[1]) / 6) * f).toFixed(1)} ${p2[0].toFixed(1)},${p2[1].toFixed(1)}`;
  }
  return d + (fechado ? "Z" : "");
}

/* POSIÇÕES DOS INGREDIENTES  [x%, y%, tamanho, camada, desfoque]  ('t' atrás do sorvete, 'f' na frente) */
const POS_DESKTOP: [number, number, number, "t" | "f", number][] = [
  [2.5, 22, 12, "f", 3], [20, 10, 4.4, "t", 0], [32, 29, 3.4, "t", 0], [64, 14, 5.6, "t", 0],
  [75, 19, 8, "t", 0], [93, 14, 5, "t", 1.5], [94, 60, 4, "t", 0], [77, 61, 7.4, "t", 0],
  [66, 86, 4, "t", 0], [39, 63, 3, "t", 0], [45, 89, 5.2, "f", 1.4], [4, 83, 8, "t", 2.5],
  [58, 34, 3.2, "f", 0], [33, 84, 3.4, "t", 0.6],
];
const POS_RETRATO: [number, number, number, "t" | "f", number][] = [
  [7, 15, 15, "f", 2.5], [89, 12, 11, "t", 0], [21, 31, 7, "t", 0], [90, 40, 8, "t", 0],
  [12, 60, 8, "t", 0.5], [93, 58, 9, "t", 1.4], [30, 70, 5, "t", 0], [78, 68, 7, "f", 1],
  [63, 21, 5, "f", 0], [50, 6, 6, "t", 1],
];

const CARACTERES = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
const SETA =
  '<svg viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M3 8h10M9 4l4 4-4 4" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

export function montarHero(raiz: HTMLElement, { config: CONFIG, sabores: SABORES, aoEscolherSabor, aoTrocarSabor }: OpcoesHero) {
  const N = SABORES.length;
  const T = CONFIG.tempos;
  const reduz = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const mqRetrato = window.matchMedia("(max-aspect-ratio: 1/1)");
  const leve = window.matchMedia("(max-width: 760px)").matches;

  const $ = (s: string, el: ParentNode = raiz) => el.querySelector(s) as El;
  const $$ = (s: string, el: ParentNode = raiz) => Array.from(el.querySelectorAll(s)) as El[];

  let destruido = false;
  const limpezas: (() => void)[] = [];
  const on = (alvo: EventTarget, tipo: string, fn: any, op?: AddEventListenerOptions | boolean) => {
    alvo.addEventListener(tipo, fn, op);
    limpezas.push(() => alvo.removeEventListener(tipo, fn, op));
  };

  /* ---------- Mini motor de animação (um por herói) ---------- */
  const Anim = (() => {
    const ativos = new Set<any>();
    let raf = 0;
    function quadro() {
      raf = 0;
      const agora = performance.now();
      ativos.forEach((a) => {
        if (a.t0 === undefined) a.t0 = agora;
        const dt = agora - a.t0 - a.atraso;
        if (dt < 0) return;
        if (!a.comecou) {
          a.comecou = true;
          a.inicio?.();
        }
        const p = a.dur > 0 ? Math.min(1, dt / a.dur) : 1;
        a.passo?.(a.ease(p), p, dt);
        if (p >= 1) {
          ativos.delete(a);
          a.fim?.();
        }
      });
      if (ativos.size && !destruido) raf = requestAnimationFrame(quadro);
    }
    return {
      add(o: any) {
        const a = Object.assign({ dur: 600, atraso: 0, ease: E.saida }, o);
        ativos.add(a);
        if (!raf) raf = requestAnimationFrame(quadro);
        return a;
      },
      parar(grupo: string) {
        ativos.forEach((a) => {
          if (a.grupo === grupo) ativos.delete(a);
        });
      },
      destruir() {
        ativos.clear();
        cancelAnimationFrame(raf);
      },
    };
  })();

  function estado(el: El, ini?: any) {
    el._s = Object.assign({ x: 0, y: 0, s: 1, r: 0, o: 1, b: 0, xu: "px", yu: "px" }, ini);
    aplicar(el);
  }
  function aplicar(el: El) {
    const s = el._s;
    el.style.transform = `translate3d(${s.x.toFixed(2)}${s.xu}, ${s.y.toFixed(2)}${s.yu}, 0) rotate(${s.r.toFixed(2)}deg) scale(${s.s.toFixed(4)})`;
    el.style.opacity = s.o.toFixed(3);
    el.style.filter = s.b > 0.1 ? `blur(${s.b.toFixed(1)}px)` : "";
  }
  function tween(el: El, para: Record<string, number>, op: any) {
    if (!el._s) estado(el);
    let de: Record<string, number> | null = null;
    return Anim.add(
      Object.assign({}, op, {
        inicio() {
          de = {};
          for (const k in para) de[k] = el._s[k];
        },
        passo(e: number) {
          if (!de) this.inicio();
          for (const k in para) el._s[k] = de![k] + (para[k] - de![k]) * e;
          aplicar(el);
        },
      }),
    );
  }

  function conteudoIngrediente(item: SaborHero["ingredientes"][number], uid: string) {
    if (typeof item === "string" && /[./]/.test(item)) return `<img src="${esc(item)}" alt="" loading="lazy" decoding="async">`;
    const tipo = typeof item === "object" ? item.tipo : item;
    const cor = typeof item === "object" ? item.cor : undefined;
    const fn = ING[tipo] || ING.folha;
    return `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${fn(uid, cor)}</svg>`;
  }

  /* =====================================================================  MONTAGEM */
  const hero = raiz;
  const palco = $(".hero__palco");
  const caixaCenas = $(".cenas");
  const canvas = $(".liquido") as unknown as HTMLCanvasElement;
  const ctx = canvas.getContext("2d")!;
  const caixaTextos = $(".textos");
  const seloMiolo = $(".selo__miolo");
  const seloValor = $(".selo__valor");
  const indice = $(".indice");
  const CENTRO_SORVETE = () => (mqRetrato.matches ? [54, 30] : [53, 34]);

  palco.style.setProperty("--base", CONFIG.corInicial);
  $(".selo textPath").textContent = CONFIG.textoSelo;
  $(".contador__total").textContent = String(N).padStart(2, "0");
  $(".contador__dica").textContent = CONFIG.dicaRolagem;

  const cenas: El[] = [];
  const blocos: { el: El; olho: El; olhoTexto: string; linhas: El[]; extras: El[] }[] = [];

  SABORES.forEach((s, i) => {
    const cena = document.createElement("section") as El;
    cena.className = "cena";
    cena.setAttribute("aria-hidden", "true");
    cena.style.setProperty("--fundo", s.fundo);
    cena.style.setProperty("--fundo2", s.fundo2 || mix(s.fundo, "#ffffff", 0.4));
    cena.style.setProperty("--fundo3", mix(s.fundo, "#000000", 0.16));
    cena.style.setProperty("--cor-palavras", s.corPalavras || "rgba(255,255,255,.6)");
    cena.style.setProperty("--incl", (s.inclinacao ?? CONFIG.inclinacaoSorvete) + "deg");

    const figura = `<img src="${esc(s.imagem)}" alt="Casquinha de sorvete sabor ${esc(s.nome)}" decoding="async" ${i === 0 ? 'fetchpriority="high"' : 'loading="eager"'} draggable="false">`;

    cena.innerHTML = `
      <div class="cena__fundo"></div>
      ${s.raios ? '<div class="cena__luz"></div>' : ""}
      <div class="camada camada--palavras" data-prof=".18" aria-hidden="true">
        <div class="palavra palavra--1"><span>${esc(s.palavra1)}</span></div>
        <div class="palavra palavra--2"><span>${esc(s.palavra2)}</span></div>
      </div>
      <div class="camada camada--tras" data-prof=".5"></div>
      <div class="camada camada--sorvete" data-prof=".3">
        <div class="sorvete"><div class="sorvete__ent"><div class="sorvete__flu"><div class="sorvete__incl">${figura}</div></div></div></div>
      </div>
      <div class="camada camada--frente" data-prof="1.1"></div>
      <div class="cena__degrade"></div>`;
    caixaCenas.appendChild(cena);

    const R = rng(hashStr("ing" + i + s.nome));
    const lista = s.ingredientes?.length ? s.ingredientes : ["folha"];
    const total = Math.max(POS_DESKTOP.length, POS_RETRATO.length);
    const ings: El[] = [];
    for (let k = 0; k < total; k++) {
      const el = document.createElement("div") as El;
      el.className = "ing";
      el.style.setProperty("--r", ((R() * 360) | 0) + "deg");
      el.style.setProperty("--fx", R() > 0.5 ? "1" : "-1");
      el.style.setProperty("--dur", (3.6 + R() * 3.4).toFixed(2) + "s");
      el.style.setProperty("--atr", (-R() * 6).toFixed(2) + "s");
      el.style.setProperty("--dx", ((R() - 0.5) * 14).toFixed(1) + "px");
      el.style.setProperty("--dy", (-8 - R() * 12).toFixed(1) + "px");
      el.style.setProperty("--rr", (4 + R() * 10).toFixed(1) + "deg");
      el.innerHTML = `<div class="ing__ent"><div class="ing__flu"><div class="ing__gira">${conteudoIngrediente(lista[k % lista.length], `in${i}_${k}`)}</div></div></div>`;
      el._ent = el.firstElementChild;
      el._sentido = R() > 0.5 ? 1 : -1;
      ings.push(el);
    }
    cena._d = {
      p1: $(".palavra--1", cena), p2: $(".palavra--2", cena),
      s1: $(".palavra--1 > span", cena), s2: $(".palavra--2 > span", cena),
      sorv: $(".sorvete__ent", cena),
      tras: $(".camada--tras", cena), frente: $(".camada--frente", cena),
      ings,
    };
    cenas.push(cena);

    const b = document.createElement("div") as El;
    b.className = "texto";
    b.innerHTML = `
      <span class="texto__olho"></span>
      <h2 class="texto__titulo">${s.titulo.map((l) => `<span class="linha"><span>${esc(l)}</span></span>`).join("")}</h2>
      <p class="texto__desc">${s.descricao || ""}</p>
      ${s.detalhes?.length ? `<div class="texto__meta">${s.detalhes.map((d) => `<span>${esc(d)}</span>`).join("")}</div>` : ""}
      ${s.botao ? `<div class="texto__acoes"><a class="pilula" href="${esc(s.botao.link)}" data-sabor="${esc(s.id)}">${esc(s.botao.texto)} ${SETA}</a></div>` : ""}`;
    caixaTextos.appendChild(b);
    blocos.push({
      el: b,
      olho: $(".texto__olho", b),
      olhoTexto: `${CONFIG.palavraSabor} ${String(i + 1).padStart(2, "0")} / ${String(N).padStart(2, "0")} — ${s.olho || s.nome}`.toUpperCase(),
      linhas: $$(".linha > span", b),
      extras: $$(".texto__desc, .texto__meta, .texto__acoes", b),
    });

    const bt = document.createElement("button");
    bt.type = "button";
    bt.textContent = s.nome;
    bt.setAttribute("aria-label", `Ver sabor ${s.nome}`);
    on(bt, "click", () => irParaPeloClique(i));
    indice.appendChild(bt);
  });

  // Botão "Quero no meu evento": avisa o formulário qual sabor pré-selecionar.
  on(caixaTextos, "click", (e: Event) => {
    const a = (e.target as HTMLElement).closest("a[data-sabor]") as HTMLAnchorElement | null;
    if (a && aoEscolherSabor) aoEscolherSabor(a.dataset.sabor!);
  });

  function posicionar() {
    const POS = mqRetrato.matches ? POS_RETRATO : POS_DESKTOP;
    cenas.forEach((cena) => {
      cena._d.ings.forEach((el: El, k: number) => {
        const p = POS[k];
        if (!p) {
          el.remove();
          el._pos = null;
          return;
        }
        const [x, y, s, camada, blur] = p;
        el._pos = [x, y];
        el.style.left = x + "%";
        el.style.top = y + "%";
        el.style.setProperty("--s", String(s));
        el.style.setProperty("--f", blur > 0 && !leve ? `blur(${blur}px)` : blur > 1.5 ? `blur(${Math.min(blur, 2)}px)` : "none");
        (camada === "f" ? cena._d.frente : cena._d.tras).appendChild(el);
      });
      const c = CENTRO_SORVETE();
      const ativos = cena._d.ings.filter((el: El) => el._pos);
      ativos
        .slice()
        .sort((a: El, b: El) => Math.hypot(a._pos[0] - c[0], a._pos[1] - c[1]) - Math.hypot(b._pos[0] - c[0], b._pos[1] - c[1]))
        .forEach((el: El, k: number) => {
          el._ordem = k;
        });
    });
    ajustarPalavras();
  }

  function ajustarPalavras() {
    const W = palco.clientWidth;
    const maxW = mqRetrato.matches ? W * 0.91 : W * 0.62;
    cenas.forEach((cena) => {
      const escondida = !cena.classList.contains("is-visivel");
      if (escondida) {
        cena.style.visibility = "hidden";
        cena.classList.add("is-visivel");
      }
      [cena._d.s1, cena._d.s2].forEach((sp: El) => {
        sp.style.transform = "";
        const w = sp.getBoundingClientRect().width;
        sp._k = w > maxW ? maxW / w : 1;
        sp.style.transform = sp._k < 1 ? `scale(${sp._k.toFixed(4)})` : "";
      });
      if (escondida) {
        cena.classList.remove("is-visivel");
        cena.style.visibility = "";
      }
    });
  }

  const grao = $(".grao");
  if (CONFIG.granulado && grao) {
    const g = document.createElement("canvas");
    g.width = g.height = 160;
    const gx = g.getContext("2d")!;
    const img = gx.createImageData(160, 160);
    for (let i = 0; i < img.data.length; i += 4) {
      const v = Math.random() * 255;
      img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
      img.data[i + 3] = Math.random() * 16;
    }
    gx.putImageData(img, 0, 0);
    grao.style.backgroundImage = `url(${g.toDataURL()})`;
  }

  /* =====================================================================  A ONDA LÍQUIDA */
  let W = 0, H = 0, dpr = 1;
  function medir() {
    W = palco.clientWidth;
    H = palco.clientHeight;
    dpr = Math.min(window.devicePixelRatio || 1, leve ? 1.5 : 2);
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
  }

  type Semente = {
    a: number; b: number; c: number;
    linguas: { y: number; w: number; a: number; v: number; f: number }[];
    gotas: { y: number; p0: number; vida: number; dist: number; r: number; sobe: number }[];
  };
  function novaSemente(): Semente {
    const R = rng((Math.random() * 1e9) | 0);
    const linguas = [];
    const n = 6 + ((R() * 3) | 0);
    for (let i = 0; i < n; i++) {
      const frente = R() > 0.25;
      linguas.push({ y: 0.03 + R() * 0.94, w: 0.026 + R() * 0.045, a: frente ? 0.4 + R() * 1.1 : -(0.3 + R() * 0.45), v: 1.5 + R() * 3, f: R() * 6.28 });
    }
    const gotas = [];
    for (let i = 0; i < 9; i++) gotas.push({ y: 0.05 + R() * 0.9, p0: 0.08 + R() * 0.6, vida: 0.14 + R() * 0.22, dist: 0.35 + R() * 0.9, r: 3 + R() * 7, sobe: (R() - 0.5) * 30 });
    return { a: R() * 6.28, b: R() * 6.28, c: R() * 6.28, linguas, gotas };
  }

  function bordaX(yy: number, _p: number, t: number, sem: Semente, A: number, frente: number, env: number) {
    let o =
      Math.sin(yy * 4.2 + sem.a + t * 1.7) * 0.5 +
      Math.sin(yy * 9.6 + sem.b - t * 2.4) * 0.24 +
      Math.sin(yy * 21.5 + sem.c + t * 3.3) * 0.08 +
      Math.sin(yy * 41 + sem.a * 2 - t * 4.1) * 0.035;
    for (const l of sem.linguas) {
      const z = (yy - l.y) / l.w, z2 = z * z;
      o += l.a * (0.45 * Math.exp(-z2) + 0.55 * Math.exp(-z2 * z2)) * (0.78 + 0.22 * Math.sin(t * l.v + l.f));
    }
    return frente + o * A * env;
  }

  function caminhoOnda(p: number, t: number, dir: number, sem: Semente) {
    const A = Math.min(W * 0.075, 130) * (mqRetrato.matches ? 1.25 : 1);
    const M = A * 2.7 + 40;
    const frente = -M + (W + 2 * M) * p;
    const env = Math.pow(Math.sin(Math.PI * clamp(p)), 0.75);
    const n = Math.max(36, Math.round(H / 13));
    const pts: number[][] = [];
    for (let i = 0; i <= n; i++) {
      const y = -60 + (H + 120) * (i / n);
      let x = bordaX(y / H, p, t, sem, A, frente, env);
      if (dir < 0) x = W - x;
      pts.push([x, y]);
    }
    const longe = dir > 0 ? -M * 4 - 200 : W + M * 4 + 200;
    const d = `M${longe},-60L` + suave(pts, false).slice(1) + `L${longe},${H + 60}Z`;
    return { d, pts, A, frente, env, longe };
  }

  const suportaPath =
    typeof CSS !== "undefined" &&
    (CSS.supports("clip-path", 'path("M0 0L1 0L1 1Z")') || CSS.supports("-webkit-clip-path", 'path("M0 0L1 0L1 1Z")'));
  function recortar(el: El, onda: ReturnType<typeof caminhoOnda>) {
    const v = suportaPath
      ? `path("${onda.d}")`
      : `polygon(${onda.longe}px -60px, ${onda.pts.map((p) => `${p[0].toFixed(1)}px ${p[1].toFixed(1)}px`).join(",")}, ${onda.longe}px ${H + 60}px)`;
    el.style.clipPath = v;
    el.style.setProperty("-webkit-clip-path", v);
  }

  function desenharOnda(onda: ReturnType<typeof caminhoOnda>, p: number, t: number, dir: number, sem: Semente, corNova: string) {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    const path = new Path2D(onda.d);
    const forca = Math.sin(Math.PI * clamp(p));

    ctx.save();
    ctx.translate(dir * 10, 0);
    ctx.lineJoin = "round";
    for (let k = 14; k >= 1; k--) {
      ctx.lineWidth = 4 + k * k * 0.46;
      ctx.strokeStyle = `rgba(20,8,0,${(0.022 * forca).toFixed(4)})`;
      ctx.stroke(path);
    }
    ctx.restore();
    ctx.save();
    ctx.globalCompositeOperation = "destination-out";
    ctx.fill(path);
    ctx.restore();

    ctx.save();
    ctx.clip(path);
    ctx.lineJoin = "round";
    ctx.lineWidth = 34;
    ctx.strokeStyle = rgba(mix(corNova, "#000000", 0.35), 0.22 * forca);
    ctx.stroke(path);
    ctx.lineWidth = 12;
    ctx.strokeStyle = rgba(mix(corNova, "#000000", 0.25), 0.25 * forca);
    ctx.stroke(path);
    ctx.translate(-dir * 5, 0);
    ctx.lineWidth = 2.6;
    ctx.strokeStyle = `rgba(255,255,255,${(0.55 * forca).toFixed(3)})`;
    ctx.stroke(path);
    ctx.restore();

    for (const g of sem.gotas) {
      const q = (p - g.p0) / g.vida;
      if (q <= 0 || q >= 1) continue;
      const yy = g.y;
      const bx = bordaX(yy, p, t, sem, onda.A, onda.frente, onda.env);
      const off = g.dist * onda.A * Math.sin(Math.PI * q);
      let x = bx + off;
      if (dir < 0) x = W - x;
      const y = yy * H + g.sobe * q;
      const r = g.r * (0.55 + 0.45 * Math.sin(Math.PI * q)) * (W < 700 ? 0.8 : 1);
      ctx.beginPath();
      ctx.arc(x, y + 1.5, r, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(20,8,0,.18)";
      ctx.fill();
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fillStyle = corNova;
      ctx.fill();
      ctx.beginPath();
      ctx.arc(x - r * 0.32, y - r * 0.34, r * 0.3, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(255,255,255,.75)";
      ctx.fill();
    }
  }
  function limparOnda() {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  }

  /* =====================================================================  ENTRADA E SAÍDA DE CADA SABOR */
  function prepararEntrada(cena: El) {
    const d = cena._d, ret = mqRetrato.matches;
    const k1 = d.s1._k || 1, k2 = d.s2._k || 1;
    const w1 = d.s1.offsetWidth * k1, w2 = d.s2.offsetWidth;
    const ini1 = W * (ret ? 0.5 : 0.56) - w1 / 2;
    const esq2 = d.p2.offsetLeft + w2 * (1 - k2);
    estado(d.p1, { x: Math.max(W * 0.08, ini1 - d.p1.offsetLeft) });
    estado(d.p2, { x: Math.max(W * 0.2, W * (ret ? 0.86 : 0.9) - esq2) });
    estado(d.sorv, { y: 26, yu: "%", s: 0.56, r: -10, o: 0, b: leve ? 0 : 14 });
    const c = CENTRO_SORVETE();
    d.ings.forEach((el: El) => {
      if (!el._pos) return;
      const dx = ((c[0] - el._pos[0]) / 100) * W, dy = ((c[1] - el._pos[1]) / 100) * H;
      estado(el._ent, { x: dx * 0.92, y: dy * 0.92, s: 0.18, r: -150 * el._sentido, o: 0 });
    });
  }

  function animarEntrada(cena: El, grupo: string) {
    const d = cena._d;
    tween(d.p1, { x: 0 }, { atraso: T.palavras, dur: T.palavrasDur, ease: E.meio, grupo });
    tween(d.p2, { x: 0 }, { atraso: T.palavras + 50, dur: T.palavrasDur + 150, ease: E.meio, grupo });
    tween(d.sorv, { y: 0, s: 1, r: 0 }, { atraso: T.sorvete, dur: T.sorveteDur, ease: E.mola, grupo });
    tween(d.sorv, { o: 1 }, { atraso: T.sorvete, dur: T.sorveteDur * 0.42, ease: E.linear, grupo });
    tween(d.sorv, { b: 0 }, { atraso: T.sorvete, dur: T.sorveteDur * 0.65, ease: E.saida, grupo });
    d.ings.forEach((el: El) => {
      if (!el._pos) return;
      const at = T.ingredientes + el._ordem * 32;
      tween(el._ent, { x: 0, y: 0, s: 1, r: 0 }, { atraso: at, dur: T.ingredientesDur, ease: E.saida, grupo });
      tween(el._ent, { o: 1 }, { atraso: at, dur: 280, ease: E.linear, grupo });
    });
  }

  function estadoFinal(cena: El) {
    const d = cena._d;
    estado(d.p1);
    estado(d.p2);
    estado(d.sorv);
    d.ings.forEach((el: El) => estado(el._ent));
  }

  function embaralhar(el: El, texto: string, dur: number, atraso: number, grupo: string) {
    el.textContent = "";
    Anim.add({
      dur, atraso, grupo, ease: E.linear,
      passo(e: number) {
        const n = texto.length, feitos = Math.floor(e * n);
        let s = "";
        for (let i = 0; i < n; i++) {
          const c = texto[i];
          if (i < feitos || c === " " || c === "/" || c === "—") s += c;
          else if (i < feitos + 5) s += CARACTERES[(Math.random() * CARACTERES.length) | 0];
          else s += " ";
        }
        el.textContent = s;
      },
      fim() {
        el.textContent = texto;
      },
    });
  }

  function sairTexto(i: number) {
    const b = blocos[i], g = "texto" + i;
    Anim.parar(g);
    b.linhas.forEach((l, k) => tween(l, { y: -112 }, { dur: 520, atraso: k * 45, ease: E.entrar, grupo: g }));
    [b.olho, ...b.extras].forEach((el) => tween(el, { o: 0, y: -10 }, { dur: 360, ease: E.linear, grupo: g }));
    Anim.add({ dur: 0, atraso: 700, grupo: g, fim: () => b.el.classList.remove("is-visivel") });
  }

  function entrarTexto(i: number, atraso: number) {
    const b = blocos[i], g = "texto" + i;
    Anim.parar(g);
    b.el.classList.add("is-visivel");
    b.linhas.forEach((l) => estado(l, { y: 112, yu: "%" }));
    estado(b.olho, { o: 1 });
    b.olho.textContent = "";
    b.extras.forEach((el) => estado(el, { o: 0, y: 16 }));
    embaralhar(b.olho, b.olhoTexto, 750, atraso, g);
    b.linhas.forEach((l, k) => tween(l, { y: 0 }, { atraso: atraso + 80 + k * 95, dur: 1000, ease: E.saida, grupo: g }));
    b.extras.forEach((el, k) => tween(el, { o: 1, y: 0 }, { atraso: atraso + 320 + k * 90, dur: 850, ease: E.saida, grupo: g }));
  }

  function textoFinal(i: number) {
    const b = blocos[i];
    b.el.classList.add("is-visivel");
    b.linhas.forEach((l) => estado(l, { yu: "%" }));
    estado(b.olho);
    b.olho.textContent = b.olhoTexto;
    b.extras.forEach((el) => estado(el));
  }

  function trocarSelo(i: number, atraso: number) {
    const valor = SABORES[i].selo;
    Anim.parar("selo");
    if (!seloMiolo._s) estado(seloMiolo, { o: 0, s: 0.6 });
    tween(seloMiolo, { o: 0, s: 0.75, r: 40 }, { dur: 360, ease: E.entrar, grupo: "selo" });
    if (!valor) return;
    Anim.add({
      dur: 0, atraso, grupo: "selo",
      fim: () => {
        estado(seloMiolo, { o: 0, s: 0.55, r: -120 });
        seloValor.textContent = valor;
      },
    });
    tween(seloMiolo, { o: 1, s: 1, r: 0 }, { atraso: atraso + 10, dur: 1100, ease: E.saida, grupo: "selo" });
    const m = String(valor).match(/^(-?)(\d+)(.*)$/);
    if (m) {
      const alvo = +m[2];
      Anim.add({ dur: 900, atraso: atraso + 10, ease: E.saida, grupo: "selo", passo: (e: number) => { seloValor.textContent = m[1] + Math.round(alvo * e) + m[3]; } });
    }
  }

  function atualizarInterface(i: number) {
    const s = SABORES[i];
    palco.style.setProperty("--ink", s.corTexto || "#1b1208");
    palco.style.setProperty("--fundo-atual", s.fundo);
    raiz.style.setProperty("--ink", s.corTexto || "#1b1208");
    raiz.style.setProperty("--fundo-atual", s.fundo);
    $$("button", indice).forEach((b, k) => {
      b.classList.toggle("is-ativo", k === i);
      b.setAttribute("aria-current", k === i ? "true" : "false");
    });
    const at = $(".contador__atual");
    at.style.transition = "none";
    at.style.transform = "translateY(100%)";
    at.textContent = String(i + 1).padStart(2, "0");
    void at.offsetWidth;
    at.style.transition = "";
    at.style.transform = "translateY(0)";
    $(".contador__progresso").style.transform = `scaleX(${N > 1 ? i / (N - 1) : 1})`;
    cenas.forEach((c, k) => c.setAttribute("aria-hidden", k === i ? "false" : "true"));
    aoTrocarSabor?.(i);
  }

  /* =====================================================================  TROCA DE SABOR */
  let atual = -1, ocupado = false;
  let pendente: { i: number; dir?: number } | null = null;

  function irPara(i: number, dir?: number) {
    i = ((i % N) + N) % N;
    if (ocupado) {
      pendente = { i, dir };
      return;
    }
    if (i === atual) return;
    if (!dir) dir = atual < 0 || i > atual ? 1 : -1;
    transicao(atual, i, dir);
  }

  let camadasAtivas: El[] = [];

  function transicao(deI: number, paraI: number, dir: number) {
    ocupado = true;
    const de = deI >= 0 ? cenas[deI] : null;
    const para = cenas[paraI];
    const sabor = SABORES[paraI];
    const grupo = "cena" + paraI;
    medir();
    Anim.parar(grupo);
    atual = paraI;

    if (reduz) {
      para.classList.add("is-visivel");
      para.style.zIndex = "3";
      estadoFinal(para);
      estado(para, { o: 0 });
      if (deI >= 0) blocos[deI].el.classList.remove("is-visivel");
      textoFinal(paraI);
      seloValor.textContent = sabor.selo || "";
      estado(seloMiolo, { o: sabor.selo ? 1 : 0 });
      atualizarInterface(paraI);
      tween(para, { o: 1 }, {
        dur: 380, ease: E.linear, grupo,
        fim() {
          para.style.zIndex = "2";
          para.style.transform = "";
          para.style.opacity = "";
          para.style.filter = "";
          if (de) {
            de.classList.remove("is-visivel");
            de.style.zIndex = "";
          }
          terminou();
        },
      });
      return;
    }

    para.classList.add("is-visivel");
    para.style.zIndex = "3";
    prepararEntrada(para);
    const sem = novaSemente();
    recortar(para, caminhoOnda(0, 0, dir, sem));
    camadasAtivas = $$(".cena.is-visivel .camada", palco);
    aplicarParallax();

    if (deI >= 0) sairTexto(deI);
    entrarTexto(paraI, T.texto);
    trocarSelo(paraI, T.texto + 120);
    animarEntrada(para, grupo);
    Anim.add({ dur: 0, atraso: T.onda * 0.45, grupo: "ui", fim: () => atualizarInterface(paraI) });

    let t0: number | null = null;
    Anim.add({
      dur: T.onda, ease: E.liquido, grupo: "onda",
      passo(e: number) {
        const agora = performance.now();
        if (t0 === null) t0 = agora;
        const t = (agora - t0) / 1000;
        const onda = caminhoOnda(e, t, dir, sem);
        recortar(para, onda);
        desenharOnda(onda, e, t, dir, sem, sabor.fundo);
      },
      fim() {
        para.style.clipPath = "";
        para.style.removeProperty("-webkit-clip-path");
        para.style.zIndex = "2";
        limparOnda();
        if (de) {
          de.classList.remove("is-visivel");
          de.style.zIndex = "";
          Anim.parar("cena" + deI);
        }
        camadasAtivas = $$(".cena.is-visivel .camada", palco);
        terminou();
      },
    });
  }

  function terminou() {
    ocupado = false;
    if (pendente) {
      const p = pendente;
      pendente = null;
      if (p.i !== atual) irPara(p.i, p.dir);
    }
  }

  /* =====================================================================  PARALLAX COM O MOUSE */
  let mx = 0, my = 0, px = 0, py = 0, rafP = 0;
  function aplicarParallax() {
    camadasAtivas.forEach((c) => {
      const k = +(c.dataset.prof || 0);
      c.style.transform = `translate3d(${(-px * k * 26).toFixed(2)}px, ${(-py * k * 16).toFixed(2)}px, 0)`;
    });
  }
  function passoParallax() {
    rafP = 0;
    px += (mx - px) * 0.07;
    py += (my - py) * 0.07;
    aplicarParallax();
    if (!destruido && (Math.abs(mx - px) > 0.0015 || Math.abs(my - py) > 0.0015)) rafP = requestAnimationFrame(passoParallax);
  }
  if (!reduz) {
    on(palco, "pointermove", (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const r = palco.getBoundingClientRect();
      mx = ((e.clientX - r.left) / r.width) * 2 - 1;
      my = ((e.clientY - r.top) / r.height) * 2 - 1;
      if (!rafP) rafP = requestAnimationFrame(passoParallax);
    });
    on(palco, "pointerleave", () => {
      mx = my = 0;
      if (!rafP) rafP = requestAnimationFrame(passoParallax);
    });
  }

  /* =====================================================================  MODO ROLAGEM */
  let travaRolagem = 0;
  const marcas: El[] = [];
  const topoHero = () => hero.getBoundingClientRect().top + window.scrollY;
  const distancia = () => Math.max(1, hero.offsetHeight - window.innerHeight);

  function montarRolagem() {
    hero.style.height = N * 100 + "vh";
    hero.style.height = N * 100 + "svh";
    if (CONFIG.encaixarNaRolagem && N > 1) {
      document.documentElement.classList.add("com-encaixe");
      for (let i = 0; i < N; i++) {
        const m = document.createElement("div") as El;
        m.className = "marca-encaixe";
        hero.appendChild(m);
        marcas.push(m);
      }
    }
    posicionarMarcas();
  }
  function posicionarMarcas() {
    const d = distancia();
    marcas.forEach((m, i) => {
      m.style.top = (N > 1 ? (i * d) / (N - 1) : 0) + "px";
    });
  }
  function indicePelaRolagem() {
    const p = clamp((window.scrollY - topoHero()) / distancia());
    return N > 1 ? Math.round(p * (N - 1)) : 0;
  }
  function aoRolar() {
    if (performance.now() < travaRolagem) return;
    const i = indicePelaRolagem();
    if (i !== atual || ocupado) irPara(i);
  }
  function irParaPeloClique(i: number) {
    travaRolagem = performance.now() + 1300;
    irPara(i);
    const alvo = topoHero() + (N > 1 ? (i * distancia()) / (N - 1) : 0);
    window.scrollTo({ top: alvo, behavior: reduz ? "auto" : "smooth" });
  }

  /* Teclado: setas trocam o sabor quando o herói está na tela */
  let visivel = true;
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(([en]) => {
      visivel = en.isIntersecting;
    }, { threshold: 0.35 });
    io.observe(palco);
    limpezas.push(() => io.disconnect());
  }

  /* =====================================================================  INÍCIO */
  function iniciar() {
    if (destruido) return;
    medir();
    posicionar();
    montarRolagem();
    on(window, "scroll", aoRolar, { passive: true });
    on(window, "keydown", (e: KeyboardEvent) => {
      if (!visivel || e.altKey || e.metaKey || e.ctrlKey) return;
      const alvo = e.target as HTMLElement | null;
      if (alvo && /^(INPUT|TEXTAREA|SELECT)$/.test(alvo.tagName)) return;
      if (e.key === "ArrowRight") irParaPeloClique(Math.min(N - 1, atual + 1));
      if (e.key === "ArrowLeft") irParaPeloClique(Math.max(0, atual - 1));
    });
    irPara(indicePelaRolagem(), 1);
    raiz.classList.add("is-pronto");
  }

  let redimTimer = 0;
  on(window, "resize", () => {
    clearTimeout(redimTimer);
    redimTimer = window.setTimeout(() => {
      medir();
      posicionar();
      posicionarMarcas();
    }, 120);
  });
  on(mqRetrato, "change", () => {
    medir();
    posicionar();
  });

  let comecou = false;
  const comecar = () => {
    if (comecou || destruido) return;
    comecou = true;
    iniciar();
  };
  const tempoLimite = window.setTimeout(comecar, 1500);
  if (document.fonts?.ready) document.fonts.ready.then(comecar);
  else comecar();

  return () => {
    destruido = true;
    clearTimeout(tempoLimite);
    clearTimeout(redimTimer);
    cancelAnimationFrame(rafP);
    Anim.destruir();
    limpezas.forEach((f) => f());
    document.documentElement.classList.remove("com-encaixe");
    hero.style.height = "";
    marcas.forEach((m) => m.remove());
    caixaCenas.replaceChildren();
    caixaTextos.replaceChildren();
    indice.replaceChildren();
  };
}
