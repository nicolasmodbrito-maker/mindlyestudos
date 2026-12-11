/**
 * Pedidos FICTÍCIOS para a demonstração do painel (nomes e telefones inventados).
 * Só aparecem no modo demonstração e no computador de desenvolvimento.
 */
import type { NovoPedido, Pedido, Regras, StatusPedido } from "./tipos";
import { criarPedido, aplicarAlteracao } from "./pedidos";
import { isoData } from "./formatar";
import { calcularOrcamento } from "./precificacao";
import { escreverMensagemLocal } from "./mensagem-local";

/** Próxima data a partir de hoje + dias que cai no dia da semana pedido (0 = domingo). */
function proximo(hoje: Date, dias: number, diaSemana?: number) {
  const d = new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate() + dias, 12);
  if (diaSemana !== undefined) while (d.getDay() !== diaSemana) d.setDate(d.getDate() + 1);
  return isoData(d);
}

interface Exemplo {
  dados: NovoPedido;
  status: StatusPedido;
  horasAtras: number;
  valorFechado?: boolean;
  motivoPerda?: string;
  nota?: string;
  comResposta?: boolean;
}

export function pedidosDeExemplo(regras: Regras, agora = new Date()): Pedido[] {
  const h = agora;
  const ex: Exemplo[] = [
    {
      status: "novo",
      horasAtras: 2,
      dados: {
        cliente: { nome: "Mariana Alves", whatsapp: "62900000101", email: "mariana.exemplo@email.com", comoConheceu: "Instagram" },
        evento: {
          tipo: "casamento", data: proximo(h, 60, 6), horario: "19:30", duracaoHoras: 4, convidados: 150,
          cidade: "Goiânia", local: "Espaço Jardim das Flores", pacote: "premium", sabores: ["morango", "baunilha", "maracuja"],
          observacoes: "Queremos o carrinho perto da pista de dança. Dá para colocar o nome dos noivos no carrinho?",
        },
      },
    },
    {
      status: "novo",
      horasAtras: 5,
      dados: {
        cliente: { nome: "Rafael Costa", whatsapp: "62900000102", comoConheceu: "Indicação de amigos" },
        evento: {
          tipo: "infantil", data: proximo(h, 21, 0), horario: "15:00", duracaoHoras: 3, convidados: 60,
          cidade: "Aparecida de Goiânia", local: "Buffet Pequenos Sonhos", pacote: "completo", sabores: ["morango", "uva", "blueice"],
          observacoes: "Aniversário de 6 anos do Theo, tema fundo do mar.",
        },
      },
    },
    {
      status: "novo",
      horasAtras: 20,
      dados: {
        cliente: { nome: "Ana Paula Ribeiro", whatsapp: "62900000103", comoConheceu: "Instagram" },
        evento: {
          tipo: "cha", data: proximo(h, 14, 6), horario: "16:00", duracaoHoras: 2, convidados: 40,
          cidade: "Trindade", local: "Casa da família", pacote: "essencial", sabores: ["baunilha", "morango"],
          observacoes: "",
        },
      },
    },
    {
      status: "novo",
      horasAtras: 30,
      dados: {
        cliente: { nome: "Fernanda Rocha", whatsapp: "62900000104", comoConheceu: "Vi em outro evento" },
        evento: {
          tipo: "infantil", data: proximo(h, 7, 6), horario: "17:00", duracaoHoras: 3, convidados: 80,
          cidade: "Goiânia", local: "Salão do condomínio", pacote: "indefinido", sabores: [],
          observacoes: "Vi o carrinho numa festa e amei!",
        },
      },
    },
    {
      status: "em_atendimento",
      horasAtras: 50,
      nota: "Cliente pediu para incluir copinhos com a logo da empresa. Ver fornecedor.",
      dados: {
        cliente: { nome: "Juliana Prado (Construtora Horizonte)", whatsapp: "62900000105", email: "eventos.exemplo@horizonte.com" },
        evento: {
          tipo: "corporativo", data: proximo(h, 35, 4), horario: "12:00", duracaoHoras: 4, convidados: 250,
          cidade: "Goiânia", local: "Centro de Convenções", pacote: "completo", sabores: ["baunilha", "morango", "limao", "manga"],
          observacoes: "Confraternização de fim de ano dos colaboradores.",
        },
      },
    },
    {
      status: "proposta_enviada",
      horasAtras: 75,
      comResposta: true,
      dados: {
        cliente: { nome: "Beatriz Nogueira", whatsapp: "62900000106", comoConheceu: "Instagram" },
        evento: {
          tipo: "quinze", data: proximo(h, 90, 6), horario: "21:00", duracaoHoras: 4, convidados: 180,
          cidade: "Senador Canedo", local: "Villa Toscana Eventos", pacote: "premium", sabores: ["uva", "morango", "blueice"],
          observacoes: "A festa é lilás e prata.",
        },
      },
    },
    {
      status: "em_atendimento",
      horasAtras: 96,
      dados: {
        cliente: { nome: "Colégio Atlas (Marcos Vieira)", whatsapp: "62900000107" },
        evento: {
          tipo: "formatura", data: proximo(h, 120, 5), horario: "20:00", duracaoHoras: 5, convidados: 320,
          cidade: "Anápolis", local: "Clube Recreativo", pacote: "premium", sabores: ["baunilha", "morango", "uva", "maracuja", "manga", "blueice", "limao"],
          observacoes: "Formatura do 3º ano.",
        },
      },
    },
    {
      status: "fechado",
      horasAtras: 170,
      valorFechado: true,
      dados: {
        cliente: { nome: "Patrícia Lima", whatsapp: "62900000108", comoConheceu: "Google" },
        evento: {
          tipo: "corporativo", data: proximo(h, 25, 2), horario: "15:00", duracaoHoras: 3, convidados: 90,
          cidade: "Goiânia", local: "Escritório Setor Bueno", pacote: "essencial", sabores: ["baunilha", "morango", "maracuja", "uva"],
          observacoes: "Dia da família na empresa.",
        },
      },
    },
    {
      status: "realizado",
      horasAtras: 900,
      valorFechado: true,
      dados: {
        cliente: { nome: "Thiago Mendes", whatsapp: "62900000109", comoConheceu: "Indicação de amigos" },
        evento: {
          tipo: "casamento", data: proximo(h, -12, 6), horario: "20:00", duracaoHoras: 4, convidados: 120,
          cidade: "Goiânia", local: "Fazenda Santa Clara", pacote: "completo", sabores: ["baunilha", "morango", "maracuja"],
          observacoes: "",
        },
      },
    },
    {
      status: "perdido",
      horasAtras: 400,
      motivoPerda: "Achou acima do orçamento e fechou com outro fornecedor.",
      dados: {
        cliente: { nome: "Gustavo Ramos", whatsapp: "62900000110" },
        evento: {
          tipo: "outro", data: proximo(h, 40, 6), horario: "19:00", duracaoHoras: 3, convidados: 70,
          cidade: "Goiânia", local: "", pacote: "essencial", sabores: [],
          observacoes: "Aniversário de 40 anos.",
        },
      },
    },
  ];

  return ex.map((e, i) => {
    const criado = new Date(agora.getTime() - e.horasAtras * 3_600_000);
    let p = criarPedido(e.dados, "exemplo", criado);
    p = { ...p, id: `SR-EX${String(i + 1).padStart(3, "0")}` };
    const depois = (horas: number) => new Date(criado.getTime() + horas * 3_600_000);
    const o = calcularOrcamento(p.evento, regras, isoData(criado));
    if (e.comResposta || e.status === "fechado" || e.status === "realizado" || e.status === "perdido") {
      const texto = escreverMensagemLocal({ pedido: p, regras, orcamento: o, hoje: isoData(criado) });
      p = aplicarAlteracao(p, { resposta: { texto, valor: o.total, motor: "local", geradaEm: depois(1).toISOString(), versaoRegras: regras.versao } }, depois(1));
      p = aplicarAlteracao(p, { registrarWhatsapp: true }, depois(1.2));
    }
    if (e.nota) p = aplicarAlteracao(p, { status: "em_atendimento", nota: e.nota }, depois(3));
    if (e.status !== p.status) p = aplicarAlteracao(p, { status: e.status }, depois(e.status === "realizado" ? 800 : 20));
    if (e.valorFechado) p = aplicarAlteracao(p, { valorFechado: o.total }, depois(21));
    if (e.motivoPerda) p = aplicarAlteracao(p, { motivoPerda: e.motivoPerda, nota: e.motivoPerda }, depois(22));
    return p;
  });
}
