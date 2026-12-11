/** Formatação em português do Brasil (dinheiro, datas, telefones). */

const BRL = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
const BRL0 = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 });

/** R$ 3.230,00 */
export function reais(v: number) {
  return BRL.format(Number.isFinite(v) ? v : 0).replace(/ /g, " ");
}

/** R$ 3.230 (sem centavos quando o valor é redondo) */
export function reaisCurto(v: number) {
  const n = Number.isFinite(v) ? v : 0;
  return (Number.isInteger(n) ? BRL0.format(n) : BRL.format(n)).replace(/ /g, " ");
}

export function numero(v: number) {
  return new Intl.NumberFormat("pt-BR").format(v);
}

const DIAS = ["domingo", "segunda-feira", "terça-feira", "quarta-feira", "quinta-feira", "sexta-feira", "sábado"];
const DIAS_CURTOS = ["dom", "seg", "ter", "qua", "qui", "sex", "sáb"];
const MESES = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];
const MESES_CURTOS = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];

export const NOMES_MESES = MESES;

/** "2027-02-13" → Date ao meio-dia local (evita pular de dia por fuso). */
export function dataLocal(iso: string) {
  const [a, m, d] = iso.split("-").map(Number);
  return new Date(a, (m || 1) - 1, d || 1, 12, 0, 0);
}

export function isoData(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export function hojeIso() {
  return isoData(new Date());
}

export function somarDias(iso: string, dias: number) {
  const d = dataLocal(iso);
  d.setDate(d.getDate() + dias);
  return isoData(d);
}

/** dias entre hoje e a data (negativo = passou) */
export function diasAte(iso: string, hoje = hojeIso()) {
  return Math.round((dataLocal(iso).getTime() - dataLocal(hoje).getTime()) / 86_400_000);
}

export function diaDaSemana(iso: string) {
  return dataLocal(iso).getDay();
}

/** "sábado, 13 de fevereiro de 2027" */
export function dataPorExtenso(iso: string, comAno = true) {
  const d = dataLocal(iso);
  return `${DIAS[d.getDay()]}, ${d.getDate()} de ${MESES[d.getMonth()]}${comAno ? ` de ${d.getFullYear()}` : ""}`;
}

/** "sáb, 13 fev 2027" */
export function dataCurta(iso: string, comAno = true) {
  const d = dataLocal(iso);
  return `${DIAS_CURTOS[d.getDay()]}, ${d.getDate()} ${MESES_CURTOS[d.getMonth()]}${comAno ? ` ${d.getFullYear()}` : ""}`;
}

/** "13/02/2027" */
export function dataNumerica(iso: string) {
  const [a, m, d] = iso.split("-");
  return `${d}/${m}/${a}`;
}

export function nomeDiaSemana(iso: string) {
  return DIAS[dataLocal(iso).getDay()];
}

/** "há 3 h", "ontem", "há 5 dias" */
export function haQuanto(isoDataHora: string, agora = Date.now()) {
  const s = Math.max(0, Math.round((agora - new Date(isoDataHora).getTime()) / 1000));
  if (s < 60) return "agora";
  const min = Math.round(s / 60);
  if (min < 60) return `há ${min} min`;
  const h = Math.round(min / 60);
  if (h < 24) return `há ${h} h`;
  const d = Math.round(h / 24);
  if (d === 1) return "ontem";
  if (d < 30) return `há ${d} dias`;
  const meses = Math.round(d / 30);
  return meses <= 1 ? "há 1 mês" : `há ${meses} meses`;
}

export function dataHora(isoDataHora: string) {
  const d = new Date(isoDataHora);
  return `${String(d.getDate()).padStart(2, "0")}/${String(d.getMonth() + 1).padStart(2, "0")} às ${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
}

/** Só dígitos. Aceita "+55 (62) 9 9999-0001" e devolve "62999990001". */
export function soDigitos(v: string) {
  return (v || "").replace(/\D/g, "");
}

export function telefoneBR(v: string) {
  let d = soDigitos(v);
  if (d.length > 11 && d.startsWith("55")) d = d.slice(2);
  if (d.length === 11) return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
  if (d.length === 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
  return v;
}

/** Número para o link do WhatsApp (com 55 na frente). */
export function whatsappInternacional(v: string) {
  const d = soDigitos(v);
  if (!d) return "";
  return d.startsWith("55") && d.length > 11 ? d : `55${d}`;
}

/** Máscara enquanto digita: (62) 99999-0001 */
export function mascaraTelefone(v: string) {
  const d = soDigitos(v).slice(0, 11);
  if (d.length <= 2) return d.length ? `(${d}` : "";
  if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
  if (d.length <= 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
  return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
}

/** Para comparar nomes de cidade: sem acento, minúsculo, sem espaços extras. */
export function normalizar(v: string) {
  return (v || "")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9 ]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function primeiroNome(nome: string) {
  const n = (nome || "").trim().split(/\s+/)[0] || "";
  return n ? n[0].toUpperCase() + n.slice(1) : "";
}

/** Código curto e legível: SR-7K2Q9 */
export function novoId() {
  const alfabeto = "23456789ABCDEFGHJKMNPQRSTUVWXYZ";
  const bytes = new Uint8Array(5);
  globalThis.crypto.getRandomValues(bytes);
  return "SR-" + Array.from(bytes, (b) => alfabeto[b % alfabeto.length]).join("");
}

export function plural(n: number, um: string, varios: string) {
  return `${numero(n)} ${n === 1 ? um : varios}`;
}
