/**
 * Tipos compartilhados entre o site, o painel e o servidor.
 * Um pedido é guardado inteiro como um documento JSON (no banco ou no navegador).
 */

export type StatusPedido = "novo" | "em_atendimento" | "proposta_enviada" | "fechado" | "realizado" | "perdido";

export type TipoHistorico = "criado" | "status" | "nota" | "resposta" | "whatsapp" | "valor" | "edicao";

export interface ItemHistorico {
  em: string; // ISO
  tipo: TipoHistorico;
  texto: string;
}

export interface DadosCliente {
  nome: string;
  whatsapp: string; // só dígitos, com DDD (ex.: 62999990001)
  email?: string;
  comoConheceu?: string;
}

export interface DadosEvento {
  tipo: string; // id de TIPOS_EVENTO
  data: string; // AAAA-MM-DD
  horario?: string; // HH:MM
  duracaoHoras: number;
  convidados: number;
  cidade: string;
  local?: string;
  pacote: string; // id do pacote ou "indefinido"
  sabores: string[];
  observacoes?: string;
}

export type MotorIA = "claude" | "local";

export interface RespostaSalva {
  texto: string;
  valor: number; // valor que foi para a mensagem
  motor: MotorIA;
  geradaEm: string;
  versaoRegras: number;
  ajustado?: boolean; // true = valor definido à mão pelos donos para este cliente
}

export interface Pedido {
  id: string;
  criadoEm: string;
  atualizadoEm: string;
  status: StatusPedido;
  origem: "site" | "painel" | "exemplo";
  cliente: DadosCliente;
  evento: DadosEvento;
  resposta?: RespostaSalva;
  valorFechado?: number;
  motivoPerda?: string;
  historico: ItemHistorico[];
}

/** O que o formulário do site envia. */
export interface NovoPedido {
  cliente: DadosCliente;
  evento: DadosEvento;
}

/** Alterações que o painel pode fazer num pedido. */
export interface AlteracaoPedido {
  status?: StatusPedido;
  nota?: string;
  resposta?: RespostaSalva;
  valorFechado?: number | null;
  motivoPerda?: string;
  registrarWhatsapp?: boolean;
  evento?: Partial<DadosEvento>;
  cliente?: Partial<DadosCliente>;
}

/* ───────────────────────────── regras de preço (a "lei" da IA) */

export interface FaixaConvidados {
  ate: number; // até quantos convidados
  valor: number; // valor do pacote básico para essa faixa
}

export interface PacoteServico {
  id: string;
  nome: string;
  ajuste: number; // % sobre o valor da faixa
  descricao: string;
  inclui: string[];
}

export type TomDeVoz = "acolhedor" | "profissional" | "descontraido" | "elegante";
export type TamanhoMensagem = "curta" | "media" | "detalhada";

export interface Regras {
  versao: number;
  configurado: boolean; // false = ainda com os valores de exemplo
  atualizadoEm: string | null;

  // 1. Tamanho da festa
  faixas: FaixaConvidados[];
  valorPorPessoaExtra: number;
  valorMinimo: number;
  arredondarPara: number;

  // 2. Tipo de evento
  ajustesEvento: Record<string, number>;
  eventosAtendidos: Record<string, boolean>;

  // 3. Pacotes
  pacotes: PacoteServico[];
  pacotePadrao: string;
  mostrarPrecosNoSite: boolean;

  // 4. Tempo e deslocamento
  horasIncluidas: number;
  valorHoraExtra: number;
  cidadeBase: string;
  cidadesSemTaxa: string[];
  taxasCidades: { cidade: string; valor: number }[];
  taxaDeslocamentoPadrao: number;

  // 5. Datas e condições
  acrescimoFimDeSemana: number; // % sábado e domingo
  descontoDiaDeSemana: number; // % segunda a quinta
  mesesAltaTemporada: number[]; // 1-12
  acrescimoAltaTemporada: number; // %
  antecedenciaMinimaDias: number;
  maxConvidados: number;
  sinalPercentual: number;
  validadePropostaDias: number;
  formasPagamento: string;
  infoParaCliente: string; // sempre vai na mensagem
  instrucoesIA: string; // regras internas, nunca reveladas ao cliente

  // 6. Tom de voz
  tom: TomDeVoz;
  usarEmojis: boolean;
  tamanhoMensagem: TamanhoMensagem;
  mostrarDetalhamento: boolean;
  assinatura: string;
  chamadaFinal: string;
}

/* ───────────────────────────── orçamento calculado */

export interface LinhaOrcamento {
  rotulo: string;
  valor: number;
  tipo: "base" | "evento" | "pacote" | "horas" | "dia" | "temporada" | "deslocamento" | "minimo" | "arredondamento";
}

export interface Alerta {
  nivel: "info" | "atencao";
  texto: string;
}

export interface Orcamento {
  linhas: LinhaOrcamento[];
  subtotal: number;
  total: number;
  sinal: number;
  restante: number;
  porConvidado: number;
  faixaRotulo: string;
  pacote: PacoteServico;
  pacoteEscolhidoPeloCliente: boolean;
  horasExtras: number;
  taxaDeslocamento: number;
  deslocamentoEstimado: boolean;
  alertas: Alerta[];
  versaoRegras: number;
}

/** Preços "a partir de" que o site mostra na seção de pacotes. */
export interface PrecosPublicos {
  mostrar: boolean;
  faixas: number[]; // limites (ate) disponíveis para o seletor
  pacotes: { id: string; nome: string; descricao: string; inclui: string[]; precos: Record<string, number> }[];
  horasIncluidas: number;
  cidadeBase: string;
}
