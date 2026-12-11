/**
 * Redator automático (funciona sem internet e sem chave de API).
 * Monta a mensagem de WhatsApp a partir do pedido, do orçamento calculado e do
 * tom de voz escolhido pelos donos. Quando a chave do Claude está configurada,
 * o painel usa o Claude e este redator vira o plano B.
 */
import type { Orcamento, Pedido, Regras, TomDeVoz } from "./tipos";
import { dataPorExtenso, diasAte, hojeIso, numero, primeiroNome, reais } from "./formatar";
import { nomeSabor, SITE } from "./site";

type Banco = string[];

function gerador(semente: string) {
  let h = 2166136261;
  for (let i = 0; i < semente.length; i++) {
    h ^= semente.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  let a = h >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const alegre = (tom: TomDeVoz) => tom === "acolhedor" || tom === "descontraido";

const SAUDACOES: Record<TomDeVoz, Banco> = {
  acolhedor: ["Oi, {nome}! Tudo bem? 😊", "Olá, {nome}! Que bom receber o seu pedido 🍦", "Oi, {nome}, tudo certinho? 💛"],
  profissional: ["Olá, {nome}, tudo bem?", "Olá, {nome}! Obrigado pelo contato com a {marca}.", "Olá, {nome}. Tudo bem por aí?"],
  descontraido: ["Oiê, {nome}! 🍦", "E aí, {nome}! Tudo certo? 😄", "Oi, {nome}! Bora deixar essa festa ainda mais gostosa? 🍦"],
  elegante: ["Olá, {nome}. É um prazer receber o seu contato.", "Olá, {nome}, tudo bem? Agradecemos o seu interesse na {marca}.", "Olá, {nome}. Ficamos muito felizes com o seu pedido."],
};

const ABERTURAS: Record<string, { alegre: Banco; formal: Banco }> = {
  casamento: {
    alegre: ["Que alegria poder fazer parte do casamento de vocês! 💍", "Casamento com carrinho de sorvete? Os convidados vão amar! 💍", "Vai ser lindo adoçar o grande dia de vocês 🤍"],
    formal: ["Será uma honra participar de um dia tão especial.", "Obrigado por considerar a {marca} para o casamento de vocês.", "Preparamos tudo com muito cuidado para o grande dia."],
  },
  infantil: {
    alegre: ["Festa de criança combina demais com sorvete! 🎈", "A criançada vai amar o carrinho! 🎈", "Já estamos imaginando a fila de pequenos animados 😄"],
    formal: ["Um momento doce para uma data muito especial.", "Obrigado por lembrar da {marca} para o aniversário.", "Será um prazer fazer parte dessa comemoração."],
  },
  quinze: {
    alegre: ["Uma festa de 15 anos merece um momento doce e inesquecível ✨", "15 anos é para comemorar em grande estilo! ✨", "Vai ser um sucesso entre os convidados da debutante 💜"],
    formal: ["Uma festa de 15 anos merece um momento à altura.", "Será um prazer fazer parte dessa noite tão especial.", "Preparamos uma proposta pensada para essa celebração."],
  },
  corporativo: {
    alegre: ["Obrigado por pensar na {marca} para o evento da empresa! 🤝", "Sorvete no evento da empresa é sucesso garantido 😄", "Vai ser um ótimo momento para a equipe de vocês 🍦"],
    formal: ["Obrigado por considerar a {marca} para o evento corporativo.", "Será um prazer atender o evento da empresa.", "Segue a proposta para o evento corporativo."],
  },
  cha: {
    alegre: ["Que notícia linda! Vai ser um prazer adoçar esse chá 🍼", "Parabéns pela família que está crescendo! 💛", "Chá com sorvete fica ainda mais especial 🍼"],
    formal: ["Parabéns pelo momento tão especial.", "Será um prazer fazer parte dessa celebração.", "Preparamos uma proposta com muito carinho para o chá."],
  },
  formatura: {
    alegre: ["Parabéns pela formatura! 🎓 Vai ser incrível comemorar com vocês.", "Formatura merece festa à altura! 🎓", "Que conquista! Vamos adoçar essa comemoração 🎓"],
    formal: ["Parabéns pela conquista.", "Será um prazer participar da comemoração da formatura.", "Segue a proposta para a festa de formatura."],
  },
  outro: {
    alegre: ["Que bom que você pensou na gente para essa comemoração! 🎉", "Vai ser um prazer adoçar essa festa 🍦", "Adoramos saber que tem festa chegando! 🎉"],
    formal: ["Obrigado por pensar na {marca} para essa comemoração.", "Será um prazer participar do seu evento.", "Segue a proposta para o seu evento."],
  },
};

const RESUMOS: Banco = [
  "Para {data}{horario}, em {cidade}{local}, com cerca de *{convidados} convidados* e *{horas} horas* de sorvete à vontade, a proposta fica assim:",
  "Montei a proposta para {data}{horario}, em {cidade}{local}: *{convidados} convidados* e *{horas} horas* de serviço.",
  "Considerando {data}{horario}, em {cidade}{local}, com *{convidados} convidados* e *{horas} horas* de carrinho, preparei o seguinte:",
];

const FECHAMENTOS: Record<TomDeVoz, Banco> = {
  acolhedor: ["Posso reservar a data para você? 🍦", "Qualquer dúvida, é só me chamar por aqui! 💛", "Vamos garantir essa data? 🍦"],
  profissional: ["Fico à disposição para qualquer dúvida.", "Podemos seguir com a reserva?", "Aguardo o seu retorno para confirmarmos."],
  descontraido: ["Bora fechar? 🍦", "Me dá um alô que eu já seguro a data pra você! 😉", "Partiu sorvete? 🍦"],
  elegante: ["Ficamos à disposição para o que precisar.", "Será um prazer confirmar a sua reserva.", "Aguardamos o seu retorno com carinho."],
};

function limparEmojis(t: string) {
  return t
    .replace(/[\p{Extended_Pictographic}\u{1F3FB}-\u{1F3FF}\u{FE0F}\u{200D}]/gu, "")
    .replace(/[ \t]+([,.!?:)])/g, "$1")
    .replace(/[ \t]{2,}/g, " ")
    .replace(/[ \t]+$/gm, "")
    .replace(/^[ \t]+/gm, "")
    .trim();
}

export interface EntradaMensagem {
  pedido: Pick<Pedido, "id" | "cliente" | "evento">;
  regras: Regras;
  orcamento: Orcamento;
  valor?: number; // valor ajustado pelo dono (padrão: total calculado)
  variacao?: number;
  hoje?: string;
}

export function escreverMensagemLocal({ pedido, regras, orcamento: o, valor, variacao = 0, hoje = hojeIso() }: EntradaMensagem) {
  const r = gerador(`${pedido.id}:${variacao}:${regras.tom}`);
  const pick = (b: Banco) => b[Math.floor(r() * b.length)] ?? b[0];
  const tom = regras.tom;
  const e = pedido.evento;
  const total = valor && valor > 0 ? valor : o.total;
  const ajustado = total !== o.total;
  const sinal = ajustado ? Math.round((total * regras.sinalPercentual) / 100) : o.sinal;
  const restante = total - sinal;
  const porConvidado = total / Math.max(1, e.convidados);
  const curta = regras.tamanhoMensagem === "curta";
  const detalhada = regras.tamanhoMensagem === "detalhada";

  const trocar = (t: string) =>
    t
      .replaceAll("{nome}", primeiroNome(pedido.cliente.nome))
      .replaceAll("{marca}", SITE.marca)
      .replaceAll("{data}", `*${dataPorExtenso(e.data, true)}*`)
      .replaceAll("{horario}", e.horario ? ` às ${e.horario.replace(":", "h")}` : "")
      .replaceAll("{cidade}", e.cidade.trim() || regras.cidadeBase)
      .replaceAll("{local}", e.local?.trim() ? ` (${e.local.trim()})` : "")
      .replaceAll("{convidados}", numero(e.convidados))
      .replaceAll("{horas}", numero(e.duracaoHoras || regras.horasIncluidas));

  const blocos: string[] = [];
  const aberturas = ABERTURAS[e.tipo] ?? ABERTURAS.outro;
  blocos.push(`${pick(SAUDACOES[tom])} ${pick(alegre(tom) ? aberturas.alegre : aberturas.formal)}`);
  blocos.push(pick(RESUMOS));

  // Pacote
  const p = o.pacote;
  if (curta) blocos.push(`📦 *Pacote ${p.nome}:* ${p.inclui.join(", ").toLowerCase()}.`);
  else blocos.push(`📦 *Pacote ${p.nome}*\n${p.inclui.map((i) => `• ${i}`).join("\n")}`);

  if (!curta && e.sabores.length) {
    const nomes = e.sabores.map(nomeSabor);
    const lista = nomes.length > 1 ? `${nomes.slice(0, -1).join(", ")} e ${nomes[nomes.length - 1]}` : nomes[0];
    blocos.push(`🍦 Sabores que você escolheu: ${lista}.`);
  }

  // Valor
  let valorTxt = `💰 *Investimento total: ${reais(total)}*`;
  if (!curta) valorTxt += ` (cerca de ${reais(Math.round(porConvidado * 100) / 100)} por convidado)`;
  if (regras.mostrarDetalhamento && !ajustado && o.linhas.length > 1) {
    valorTxt += "\n" + o.linhas.map((l) => `• ${l.rotulo}: ${l.valor < 0 ? "− " : ""}${reais(Math.abs(l.valor))}`).join("\n");
  }
  blocos.push(valorTxt);

  // Condições
  if (curta) {
    blocos.push(`Para reservar, pedimos um sinal de ${regras.sinalPercentual}% (${reais(sinal)}). Pagamento: ${regras.formasPagamento}.`);
  } else {
    let cond = `✅ Para garantir a data, pedimos um sinal de ${regras.sinalPercentual}% (${reais(sinal)}) e o restante (${reais(restante)}) até o dia do evento. Pagamento: ${regras.formasPagamento}.`;
    if (regras.validadePropostaDias) cond += ` Esta proposta vale por ${regras.validadePropostaDias} dias.`;
    blocos.push(cond);
  }

  if (regras.infoParaCliente.trim()) blocos.push(`📍 ${regras.infoParaCliente.trim()}`);

  // Situações especiais
  const extras: string[] = [];
  const dias = e.data ? diasAte(e.data, hoje) : 99;
  if (dias >= 0 && dias < regras.antecedenciaMinimaDias)
    extras.push(alegre(tom) ? "Como a data está pertinho, vou confirmar a disponibilidade da equipe e já te aviso, combinado?" : "Como a data está próxima, vou confirmar a disponibilidade da equipe e retorno em seguida.");
  if (e.convidados > regras.maxConvidados) extras.push("Para um evento desse tamanho, podemos montar uma estrutura especial. Vamos conversar sobre os detalhes?");
  if (o.deslocamentoEstimado) extras.push("A taxa de deslocamento é uma estimativa e eu confirmo assim que souber o endereço certinho.");
  if (e.observacoes?.trim() && !curta) extras.push(alegre(tom) ? "Anotei as suas observações e já vou alinhar tudo com a equipe 😉" : "Suas observações foram anotadas e vamos alinhar os detalhes com a equipe.");
  if (detalhada && !e.horario) extras.push("Se puder, me conta o horário do evento para organizarmos a chegada do carrinho.");
  if (extras.length) blocos.push(extras.join(" "));

  const final = regras.chamadaFinal.trim() || pick(FECHAMENTOS[tom]);
  blocos.push(regras.assinatura.trim() ? `${final}\n\n${regras.assinatura.trim()}` : final);

  let texto = blocos.map(trocar).join("\n\n");
  if (!regras.usarEmojis) texto = limparEmojis(texto);
  return texto;
}
