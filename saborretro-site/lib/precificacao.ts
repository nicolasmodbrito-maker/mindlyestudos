/**
 * Motor de preços da IA.
 * Cruza os dados do pedido com as regras que os donos salvaram no painel e
 * devolve o orçamento com o cálculo linha a linha. É uma conta exata: a IA que
 * escreve a mensagem só pode usar os valores que saem daqui.
 */
import type { Alerta, DadosEvento, LinhaOrcamento, Orcamento, PacoteServico, PrecosPublicos, Regras } from "./tipos";
import { diaDaSemana, diasAte, hojeIso, NOMES_MESES, normalizar, numero, reais } from "./formatar";
import { tipoEvento } from "./site";

const arred2 = (v: number) => Math.round(v * 100) / 100;

export function arredondar(v: number, passo: number) {
  if (!passo || passo <= 0) return arred2(v);
  return Math.round(v / passo) * passo;
}

/** Valor da faixa de convidados e o rótulo dela ("101 a 150 convidados"). */
export function faixaPara(regras: Regras, convidados: number) {
  const faixas = regras.faixas.slice().sort((a, b) => a.ate - b.ate);
  let anterior = 0;
  for (const f of faixas) {
    if (convidados <= f.ate) {
      const rotulo = anterior === 0 ? `até ${numero(f.ate)} convidados` : `${numero(anterior + 1)} a ${numero(f.ate)} convidados`;
      return { valor: f.valor, rotulo, extras: 0 };
    }
    anterior = f.ate;
  }
  const ultima = faixas[faixas.length - 1] ?? { ate: 0, valor: 0 };
  const extras = Math.max(0, convidados - ultima.ate);
  return {
    valor: ultima.valor + extras * regras.valorPorPessoaExtra,
    rotulo: `acima de ${numero(ultima.ate)} convidados (+${numero(extras)} × ${reais(regras.valorPorPessoaExtra)})`,
    extras,
  };
}

export function pacoteDoPedido(regras: Regras, idPacote: string) {
  const escolhido = regras.pacotes.find((p) => p.id === idPacote);
  const pacote: PacoteServico =
    escolhido ?? regras.pacotes.find((p) => p.id === regras.pacotePadrao) ?? regras.pacotes[0];
  return { pacote, escolhido: !!escolhido };
}

function mesmaCidade(a: string, b: string) {
  const x = normalizar(a);
  const y = normalizar(b);
  if (!x || !y) return false;
  return x === y || x.startsWith(y + " ") || y.startsWith(x + " ");
}

export function taxaDeslocamento(regras: Regras, cidade: string) {
  if (!normalizar(cidade)) return { valor: 0, estimado: false, semTaxa: true };
  if (mesmaCidade(cidade, regras.cidadeBase) || regras.cidadesSemTaxa.some((c) => mesmaCidade(cidade, c))) {
    return { valor: 0, estimado: false, semTaxa: true };
  }
  const especifica = regras.taxasCidades.find((t) => mesmaCidade(cidade, t.cidade));
  if (especifica) return { valor: especifica.valor, estimado: false, semTaxa: false };
  return { valor: regras.taxaDeslocamentoPadrao, estimado: true, semTaxa: false };
}

const sinal = (v: number) => (v > 0 ? `+${v}%` : `${v}%`.replace("-", "−"));

export function calcularOrcamento(evento: DadosEvento, regras: Regras, hoje = hojeIso()): Orcamento {
  const linhas: LinhaOrcamento[] = [];
  const alertas: Alerta[] = [];
  const convidados = Math.max(1, Math.round(evento.convidados || 0));

  // 1. Faixa de convidados
  const faixa = faixaPara(regras, convidados);
  const base = faixa.valor;
  linhas.push({ rotulo: `Base: ${numero(convidados)} convidados (${faixa.rotulo})`, valor: base, tipo: "base" });

  // 2. Tipo de evento
  const tipo = tipoEvento(evento.tipo);
  const ajEvento = regras.ajustesEvento[evento.tipo] ?? regras.ajustesEvento.outro ?? 0;
  if (ajEvento) linhas.push({ rotulo: `${tipo.nome} (${sinal(ajEvento)})`, valor: arred2((base * ajEvento) / 100), tipo: "evento" });

  // 3. Pacote
  const { pacote, escolhido } = pacoteDoPedido(regras, evento.pacote);
  if (pacote.ajuste) linhas.push({ rotulo: `Pacote ${pacote.nome} (${sinal(pacote.ajuste)})`, valor: arred2((base * pacote.ajuste) / 100), tipo: "pacote" });

  // 4. Horas além das incluídas
  const horasExtras = Math.max(0, Math.ceil(evento.duracaoHoras || 0) - regras.horasIncluidas);
  if (horasExtras > 0 && regras.valorHoraExtra) {
    linhas.push({
      rotulo: `${horasExtras} ${horasExtras === 1 ? "hora extra" : "horas extras"} × ${reais(regras.valorHoraExtra)}`,
      valor: horasExtras * regras.valorHoraExtra,
      tipo: "horas",
    });
  }

  // 5. Dia da semana e temporada
  if (evento.data) {
    const dia = diaDaSemana(evento.data);
    if ((dia === 0 || dia === 6) && regras.acrescimoFimDeSemana) {
      linhas.push({
        rotulo: `${dia === 6 ? "Sábado" : "Domingo"} (${sinal(regras.acrescimoFimDeSemana)})`,
        valor: arred2((base * regras.acrescimoFimDeSemana) / 100),
        tipo: "dia",
      });
    } else if (dia >= 1 && dia <= 4 && regras.descontoDiaDeSemana) {
      linhas.push({
        rotulo: `Segunda a quinta (${sinal(-Math.abs(regras.descontoDiaDeSemana))})`,
        valor: -arred2((base * Math.abs(regras.descontoDiaDeSemana)) / 100),
        tipo: "dia",
      });
    }
    const mes = Number(evento.data.slice(5, 7));
    if (regras.acrescimoAltaTemporada && regras.mesesAltaTemporada.includes(mes)) {
      linhas.push({
        rotulo: `Alta temporada: ${NOMES_MESES[mes - 1]} (${sinal(regras.acrescimoAltaTemporada)})`,
        valor: arred2((base * regras.acrescimoAltaTemporada) / 100),
        tipo: "temporada",
      });
    }
  }

  // 6. Deslocamento
  const desl = taxaDeslocamento(regras, evento.cidade);
  if (desl.valor > 0) {
    linhas.push({
      rotulo: `Deslocamento até ${evento.cidade.trim()}${desl.estimado ? " (taxa padrão)" : ""}`,
      valor: desl.valor,
      tipo: "deslocamento",
    });
  }

  // 7. Mínimo e arredondamento
  let subtotal = arred2(linhas.reduce((s, l) => s + l.valor, 0));
  let minimoAplicado = false;
  if (subtotal < regras.valorMinimo) {
    linhas.push({ rotulo: "Ajuste para o valor mínimo", valor: arred2(regras.valorMinimo - subtotal), tipo: "minimo" });
    subtotal = regras.valorMinimo;
    minimoAplicado = true;
  }
  const total = Math.max(regras.valorMinimo, arredondar(subtotal, regras.arredondarPara));
  const dif = arred2(total - subtotal);
  if (dif !== 0) linhas.push({ rotulo: "Arredondamento", valor: dif, tipo: "arredondamento" });

  const valorSinal = Math.round((total * regras.sinalPercentual) / 100);

  // Alertas para quem vai responder
  if (!regras.configurado) alertas.push({ nivel: "info", texto: "Valores de exemplo. Configure os preços para a IA usar os de vocês." });
  if (regras.eventosAtendidos[evento.tipo] === false) alertas.push({ nivel: "atencao", texto: `Vocês marcaram que não atendem “${tipo.nome}”.` });
  if (evento.data) {
    const dias = diasAte(evento.data, hoje);
    if (dias < 0) alertas.push({ nivel: "atencao", texto: "A data do evento já passou." });
    else if (dias < regras.antecedenciaMinimaDias)
      alertas.push({
        nivel: "atencao",
        texto: `Faltam ${dias === 0 ? "menos de 1 dia" : dias === 1 ? "só 1 dia" : `só ${dias} dias`} (o mínimo de vocês é ${regras.antecedenciaMinimaDias}). Confirme a agenda antes de responder.`,
      });
  }
  if (convidados > regras.maxConvidados)
    alertas.push({ nivel: "atencao", texto: `${numero(convidados)} convidados passa do limite configurado (${numero(regras.maxConvidados)}).` });
  if (!escolhido) alertas.push({ nivel: "info", texto: `O cliente não escolheu o pacote: usei o ${pacote.nome}, que é o padrão.` });
  if (desl.estimado)
    alertas.push({ nivel: "info", texto: `${evento.cidade.trim()} não tem taxa cadastrada: usei a taxa padrão de ${reais(regras.taxaDeslocamentoPadrao)}.` });
  if (!normalizar(evento.cidade)) alertas.push({ nivel: "info", texto: "Cidade não informada: calculei sem deslocamento." });
  if (minimoAplicado) alertas.push({ nivel: "info", texto: `Aplicado o valor mínimo de ${reais(regras.valorMinimo)}.` });

  return {
    linhas,
    subtotal,
    total,
    sinal: valorSinal,
    restante: total - valorSinal,
    porConvidado: arred2(total / convidados),
    faixaRotulo: faixa.rotulo,
    pacote,
    pacoteEscolhidoPeloCliente: escolhido,
    horasExtras,
    taxaDeslocamento: desl.valor,
    deslocamentoEstimado: desl.estimado,
    alertas,
    versaoRegras: regras.versao,
  };
}

/** Valores que a mensagem pode citar (o "cofre" da regra de ouro). */
export function valoresAutorizados(o: Orcamento, regras: Regras, valorProposta = o.total) {
  const fator = o.total > 0 ? valorProposta / o.total : 1;
  const sinal = valorProposta === o.total ? o.sinal : Math.round((valorProposta * regras.sinalPercentual) / 100);
  const lista: { valor: number; tolerancia: number; nome: string }[] = [
    { valor: valorProposta, tolerancia: 0.5, nome: "total" },
    { valor: sinal, tolerancia: 0.5, nome: "sinal" },
    { valor: valorProposta - sinal, tolerancia: 0.5, nome: "restante" },
    { valor: arred2(o.porConvidado * fator), tolerancia: 1, nome: "por convidado" },
    { valor: regras.valorHoraExtra, tolerancia: 0.5, nome: "hora extra" },
    { valor: regras.valorPorPessoaExtra, tolerancia: 0.5, nome: "pessoa extra" },
  ];
  if (valorProposta === o.total) for (const l of o.linhas) lista.push({ valor: Math.abs(l.valor), tolerancia: 0.5, nome: l.rotulo });
  return lista.filter((v) => v.valor > 0);
}

/** Lê todos os "R$ 1.234,56" de um texto. */
export function valoresNoTexto(texto: string) {
  const achados: number[] = [];
  const re = /R\$\s*(\d{1,3}(?:\.\d{3})+(?:,\d{1,2})?|\d+(?:,\d{1,2})?)/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(texto))) achados.push(Number(m[1].replace(/\./g, "").replace(",", ".")));
  return achados;
}

/**
 * Regra de ouro: a mensagem só pode citar valores calculados pelas regras.
 * Devolve a lista de problemas (vazia = mensagem aprovada).
 */
export function conferirMensagem(texto: string, o: Orcamento, regras: Regras, valorProposta = o.total) {
  const problemas: string[] = [];
  const permitidos = valoresAutorizados(o, regras, valorProposta);
  const citados = valoresNoTexto(texto);
  for (const v of citados) {
    if (!permitidos.some((p) => Math.abs(p.valor - v) <= p.tolerancia)) problemas.push(`Valor fora das regras: ${reais(v)}`);
  }
  if (!citados.some((v) => Math.abs(v - valorProposta) <= 0.5)) problemas.push("A mensagem não traz o valor total.");
  // Desconto em % só se for o de segunda a quinta que já está no cálculo.
  const temDescontoDoDia = o.linhas.some((l) => l.tipo === "dia" && l.valor < 0);
  const descontos = Array.from(texto.matchAll(/(\d+(?:,\d+)?)\s*%\s*(?:de\s+)?(?:desconto|off)/gi), (m) => Number(m[1].replace(",", ".")));
  if (descontos.some((d) => !temDescontoDoDia || d !== Math.abs(regras.descontoDiaDeSemana)))
    problemas.push("A mensagem oferece um desconto que não está nas regras.");
  return problemas;
}

/** Preços "a partir de" para a seção de pacotes do site (sexta-feira na cidade base). */
export function precosPublicos(regras: Regras): PrecosPublicos {
  const faixas = regras.faixas.slice().sort((a, b) => a.ate - b.ate);
  return {
    mostrar: regras.mostrarPrecosNoSite,
    faixas: faixas.map((f) => f.ate),
    horasIncluidas: regras.horasIncluidas,
    cidadeBase: regras.cidadeBase,
    pacotes: regras.pacotes.map((p) => ({
      id: p.id,
      nome: p.nome,
      descricao: p.descricao,
      inclui: p.inclui,
      precos: Object.fromEntries(
        faixas.map((f) => {
          const bruto = f.valor + (f.valor * p.ajuste) / 100;
          return [String(f.ate), regras.mostrarPrecosNoSite ? Math.max(regras.valorMinimo, arredondar(bruto, regras.arredondarPara)) : 0];
        }),
      ),
    })),
  };
}
