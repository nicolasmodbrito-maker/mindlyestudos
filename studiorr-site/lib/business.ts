/**
 * Dados fixos do Studio RR. Tudo que muda com frequência (horários, serviços,
 * duração, preços) fica no banco e é editado pelo painel em /admin.
 */
export const BUSINESS = {
  name: "Studio RR",
  fullName: "Studio RR — Renata Ramos Nails",
  shortName: "StudioRR Renatanails",
  legalName: "RENATA C RAMOS - STUDIO R R - ME",
  cnpj: "27.348.534/0001-60",
  since: 2017,
  owner: "Renata Ramos",
  yearsOfExperience: 30,
  phoneDisplay: "(62) 99494-7578",
  phoneE164: "+5562994947578",
  whatsappNumber: "5562994947578",
  instagram: "studiorr_renatanails",
  instagramUrl: "https://www.instagram.com/studiorr_renatanails/",
  website: "https://studiorrnails.com.br",
  address: {
    street: "R. 1025, nº 291",
    district: "Setor Pedro Ludovico",
    city: "Goiânia",
    state: "GO",
    zip: "74823-100",
    full: "R. 1025, nº 291 - Setor Pedro Ludovico, Goiânia - GO, 74823-100",
  },
  mapsUrl:
    "https://www.google.com/maps/search/?api=1&query=StudioRR+Renatanails+R.+1025+291+Setor+Pedro+Ludovico+Goi%C3%A2nia",
  mapsEmbed:
    "https://www.google.com/maps?q=R.+1025,+291+-+Setor+Pedro+Ludovico,+Goi%C3%A2nia+-+GO,+74823-100&output=embed",
  google: { rating: 5.0, reviews: 11 },
  payments: ["Cartão de crédito", "Cartão de débito", "Pagamento por aproximação (NFC)"],
  timezone: "America/Sao_Paulo",
} as const;

export function whatsappLink(message?: string, number: string = BUSINESS.whatsappNumber) {
  const base = `https://wa.me/${number}`;
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
}

export const DEFAULT_WHATSAPP_MESSAGE =
  "Olá, Renata! Vim pelo site do Studio RR e gostaria de agendar um horário. 💅";
