/**
 * ─────────────────────────────────────────────────────────────────────────────
 *  CONTEÚDO DO SITE — troque à vontade
 *  Tudo o que o cliente lê no site (marca, contatos, sabores, perguntas…) está
 *  aqui. Os PREÇOS não ficam aqui: eles são configurados pelos donos no painel
 *  (/admin → "Configure o preço dos clientes").
 * ─────────────────────────────────────────────────────────────────────────────
 */

export const SITE = {
  marca: "Sabor Retrô",
  slogan: "Carrinho de sorvete retrô para eventos",
  descricao:
    "Sorvete expresso servido na hora, num carrinho retrô com bicicleta, guarda-sol e neon. Casamentos, aniversários, 15 anos, eventos corporativos e muito mais.",
  cidade: "Goiânia e região",
  /** WhatsApp da loja só com números e DDI (ex.: 5562999999999). Vazio = botões de WhatsApp escondidos. */
  whatsapp: "",
  /** Endereço do Instagram. Vazio = link e seção do Instagram escondidos. */
  instagram: "https://www.instagram.com/sorvetesaborretro/",
  instagramArroba: "@sorvetesaborretro",
  email: "",
  urlPadrao: "https://saborretro.vercel.app",
};

/** Tipos de evento do formulário. O "id" liga cada tipo às regras de preço do painel. */
export const TIPOS_EVENTO = [
  { id: "casamento", nome: "Casamento", curto: "Casamento", icone: "heart", cor: "#e9687f" },
  { id: "infantil", nome: "Aniversário infantil", curto: "Infantil", icone: "cake", cor: "#f29a38" },
  { id: "quinze", nome: "Festa de 15 anos", curto: "15 anos", icone: "sparkles", cor: "#8c4fa8" },
  { id: "corporativo", nome: "Evento corporativo", curto: "Corporativo", icone: "briefcase", cor: "#2f7fd1" },
  { id: "cha", nome: "Chá de bebê ou revelação", curto: "Chá", icone: "baby", cor: "#5fb89a" },
  { id: "formatura", nome: "Formatura", curto: "Formatura", icone: "graduation", cor: "#c9a227" },
  { id: "outro", nome: "Outra comemoração", curto: "Outro", icone: "party", cor: "#7a6a60" },
] as const;

export type IdTipoEvento = (typeof TIPOS_EVENTO)[number]["id"];

export function tipoEvento(id: string) {
  return TIPOS_EVENTO.find((t) => t.id === id) ?? TIPOS_EVENTO[TIPOS_EVENTO.length - 1];
}

/** Sabores que o cliente pode marcar no formulário. */
export const SABORES = [
  { id: "baunilha", nome: "Baunilha", cor: "#f3e7c4" },
  { id: "morango", nome: "Morango", cor: "#ef8a9b" },
  { id: "uva", nome: "Uva", cor: "#7d3a6d" },
  { id: "maracuja", nome: "Maracujá", cor: "#f6cf5c" },
  { id: "manga", nome: "Manga", cor: "#f5a030" },
  { id: "blueice", nome: "Blue Ice", cor: "#3f86d8" },
  { id: "limao", nome: "Limão", cor: "#a6cf4c" },
] as const;

export function nomeSabor(id: string) {
  return SABORES.find((s) => s.id === id)?.nome ?? id;
}

/** Duração que o cliente escolhe no formulário (horas). */
export const DURACOES = [2, 3, 4, 5, 6];

export const COMO_CONHECEU = ["Instagram", "Indicação de amigos", "Vi em outro evento", "Google", "Outro"];

/** Passos da seção "Como funciona". */
export const PASSOS = [
  {
    titulo: "Você pede o orçamento",
    texto: "Conta pra gente o tipo de festa, a data e quantas pessoas vão. Leva menos de um minuto.",
    cor: "#ef8a9b",
    tinta: "#3d0c18",
  },
  {
    titulo: "A proposta chega no WhatsApp",
    texto: "Com o valor fechado, o que está incluso e as condições para reservar. Sem enrolação.",
    cor: "#f6e9c8",
    tinta: "#3a2508",
  },
  {
    titulo: "A gente chega antes e monta tudo",
    texto: "O carrinho chega cerca de uma hora antes, montado, decorado e pronto para servir.",
    cor: "#7d3a6d",
    tinta: "#fbeefe",
  },
  {
    titulo: "Sorvete à vontade",
    texto: "Durante o tempo contratado, nossa equipe serve quantas casquinhas os convidados quiserem.",
    cor: "#f6cf5c",
    tinta: "#3b1d02",
  },
];

/** Destaques do carrinho (aparecem em volta da foto). x/y = ponto na foto, em %. */
export const DESTAQUES_CARRINHO = [
  { titulo: "Guarda-sol e charme retrô", texto: "Madeira, creme e detalhes de época: o carrinho vira cenário de foto da festa inteira.", x: 50, y: 12, lado: "direita" },
  { titulo: "Seis sabores na hora", texto: "Uva, manga, maracujá, morango, blue ice e limão para escolher e misturar.", x: 84, y: 29, lado: "esquerda" },
  { titulo: "Máquina de sorvete expresso", texto: "Cremoso, geladinho e servido na hora, casquinha por casquinha.", x: 72, y: 44, lado: "esquerda" },
  { titulo: "Bicicleta retrô de verdade", texto: "Cesta com flores, banco de couro e rodas creme. Todo mundo quer uma foto.", x: 13, y: 60, lado: "direita" },
  { titulo: "Neon Sabor Retrô", texto: "Acende e chama a festa para a fila mais animada da noite.", x: 82, y: 86, lado: "esquerda" },
] as const;

export const PERGUNTAS = [
  {
    p: "Com quanto tempo de antecedência preciso reservar?",
    r: "Quanto antes, melhor: as datas de sábado costumam acabar primeiro. Pedidos em cima da hora a gente confirma conforme a agenda da equipe.",
  },
  {
    p: "O sorvete é à vontade?",
    r: "Sim. Durante o tempo contratado, a equipe serve quantas casquinhas os convidados quiserem.",
  },
  {
    p: "Do que vocês precisam no local?",
    r: "Um espaço de mais ou menos 2 × 2 metros e um ponto de energia perto do carrinho. O resto a gente leva.",
  },
  {
    p: "Vocês atendem fora da cidade?",
    r: "Atendemos! Para outras cidades pode haver uma taxa de deslocamento, que já vem calculada na proposta.",
  },
  {
    p: "Como faço para garantir a data?",
    r: "Depois de receber a proposta, é só confirmar e pagar o sinal. O restante fica para perto do evento.",
  },
  {
    p: "Dá para personalizar o carrinho com o tema da festa?",
    r: "Dá, sim. Conte a sua ideia no campo de observações do orçamento que a gente responde com as possibilidades.",
  },
];

/** Faixa animada entre as seções. */
export const LETREIRO = [
  "Sorvete expresso à vontade",
  "Casamentos",
  "Aniversários",
  "15 anos",
  "Eventos corporativos",
  "Chá revelação",
  "Formaturas",
];

export function linkWhatsapp(numero: string, texto?: string) {
  const n = numero.replace(/\D/g, "");
  const q = texto ? `?text=${encodeURIComponent(texto)}` : "";
  return `https://wa.me/${n}${q}`;
}
