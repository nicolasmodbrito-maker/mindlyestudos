import type { Regras } from "./tipos";

/**
 * Regras de EXEMPLO. Servem só para o painel funcionar no primeiro acesso:
 * os donos trocam tudo em "Configure o preço dos clientes" e, a partir daí,
 * a IA passa a seguir as respostas deles.
 */
export const REGRAS_PADRAO: Regras = {
  versao: 1,
  configurado: false,
  atualizadoEm: null,

  faixas: [
    { ate: 50, valor: 950 },
    { ate: 80, valor: 1250 },
    { ate: 100, valor: 1450 },
    { ate: 150, valor: 1850 },
    { ate: 200, valor: 2250 },
    { ate: 300, valor: 2950 },
  ],
  valorPorPessoaExtra: 8,
  valorMinimo: 900,
  arredondarPara: 10,

  ajustesEvento: {
    casamento: 15,
    infantil: 0,
    quinze: 10,
    corporativo: 10,
    cha: 0,
    formatura: 10,
    outro: 0,
  },
  eventosAtendidos: {
    casamento: true,
    infantil: true,
    quinze: true,
    corporativo: true,
    cha: true,
    formatura: true,
    outro: true,
  },

  pacotes: [
    {
      id: "essencial",
      nome: "Essencial",
      ajuste: 0,
      descricao: "O carrinho retrô com o sorvete à vontade.",
      inclui: ["Carrinho retrô com bicicleta e guarda-sol", "1 atendente uniformizado", "4 sabores à escolha", "Casquinhas crocantes"],
    },
    {
      id: "completo",
      nome: "Completo",
      ajuste: 20,
      descricao: "O favorito das festas: todos os sabores e coberturas.",
      inclui: ["Tudo do Essencial", "Os 7 sabores", "Coberturas e confeitos coloridos", "Neon ligado e flores na cesta"],
    },
    {
      id: "premium",
      nome: "Premium",
      ajuste: 40,
      descricao: "Para quem quer o carrinho como atração da festa.",
      inclui: ["Tudo do Completo", "2 atendentes", "Decoração do carrinho com o tema da festa", "Copinhos e casquinhas especiais"],
    },
  ],
  pacotePadrao: "completo",
  mostrarPrecosNoSite: true,

  horasIncluidas: 3,
  valorHoraExtra: 180,
  cidadeBase: "Goiânia",
  cidadesSemTaxa: ["Goiânia", "Aparecida de Goiânia"],
  taxasCidades: [
    { cidade: "Senador Canedo", valor: 80 },
    { cidade: "Trindade", valor: 90 },
    { cidade: "Anápolis", valor: 250 },
  ],
  taxaDeslocamentoPadrao: 150,

  acrescimoFimDeSemana: 10,
  descontoDiaDeSemana: 10,
  mesesAltaTemporada: [12],
  acrescimoAltaTemporada: 10,
  antecedenciaMinimaDias: 10,
  maxConvidados: 400,
  sinalPercentual: 30,
  validadePropostaDias: 7,
  formasPagamento: "Pix, transferência ou cartão de crédito em até 3x",
  infoParaCliente: "Precisamos de um ponto de energia a até 5 metros do carrinho e de um espaço de mais ou menos 2 × 2 metros.",
  instrucoesIA:
    "Não ofereça desconto por conta própria. Se o cliente pedir algo fora do pacote, diga que vamos verificar e responder em seguida.",

  tom: "acolhedor",
  usarEmojis: true,
  tamanhoMensagem: "media",
  mostrarDetalhamento: false,
  assinatura: "Equipe Sabor Retrô",
  chamadaFinal: "Posso reservar a data para você?",
};

/** Garante que regras antigas/incompletas ganhem os campos novos. */
export function completarRegras(r: Partial<Regras> | null | undefined): Regras {
  const base = structuredClone(REGRAS_PADRAO);
  if (!r) return base;
  const out = { ...base, ...r } as Regras;
  out.ajustesEvento = { ...base.ajustesEvento, ...(r.ajustesEvento ?? {}) };
  out.eventosAtendidos = { ...base.eventosAtendidos, ...(r.eventosAtendidos ?? {}) };
  out.faixas = (r.faixas?.length ? r.faixas : base.faixas).slice().sort((a, b) => a.ate - b.ate);
  out.pacotes = r.pacotes?.length ? r.pacotes : base.pacotes;
  if (!out.pacotes.some((p) => p.id === out.pacotePadrao)) out.pacotePadrao = out.pacotes[0].id;
  return out;
}
