/** Everything the site says about the shop itself, in one place. */

const WHATSAPP_ID = '556194514711'

const ADDRESS_LINE = 'R. Maria de Lourdes G. Ferreira – Res. Parque Flamboyant, Goiânia – GO, 74860-620'

export const STORE = {
  name: 'Doce Amor',
  fullName: 'Doce Amor Cestas de Café e Presentes',
  slogan: 'Acorde quem você ama, de um jeito especial!',
  pitch: 'Cestas de café da manhã, box de luxo e presentes personalizados.',

  whatsappId: WHATSAPP_ID,
  phoneDisplay: '(61) 99451-4711',
  phoneHref: 'tel:+5561994514711',
  /** The shop's own WhatsApp catalog. */
  catalogUrl: `https://wa.me/c/${WHATSAPP_ID}`,

  instagram: {
    handle: '@cestas_doceamor',
    url: 'https://www.instagram.com/cestas_doceamor/',
    followers: '+2,2 mil',
  },
  facebook: {
    name: 'Cestas Doce Amor | Goiânia GO',
    url: 'https://www.facebook.com/search/top?q=Cestas%20Doce%20Amor%20Goi%C3%A2nia',
  },

  address: {
    street: 'R. Maria de Lourdes G. Ferreira',
    district: 'Res. Parque Flamboyant',
    city: 'Goiânia',
    state: 'GO',
    zip: '74860-620',
    line: ADDRESS_LINE,
  },
  regions: ['Goiânia', 'Águas Lindas de Goiás'],
  hours: 'Aberto 24 horas',

  rating: { value: '5,0', count: 16 },
  googleUrl:
    'https://www.google.com/maps/search/?api=1&query=' +
    encodeURIComponent('Doce Amor Cestas de Café e Presentes Goiânia'),
  directionsUrl:
    'https://www.google.com/maps/dir/?api=1&destination=' + encodeURIComponent(ADDRESS_LINE),
  mapEmbedUrl:
    'https://www.google.com/maps?output=embed&z=15&q=' + encodeURIComponent(ADDRESS_LINE),
} as const

/** What clients praise most on Google (themes, not quotes). */
export const REVIEW_THEMES = [
  {
    title: 'Atendimento',
    text: 'Resposta rápida, paciência para ajudar a escolher e cuidado em cada detalhe do pedido.',
  },
  {
    title: 'Qualidade',
    text: 'Itens frescos, montagem caprichada e acabamento que faz bonito na hora da surpresa.',
  },
  {
    title: 'Preço justo',
    text: 'Cestas completas com valores honestos, do mimo simples à caixa para a família toda.',
  },
  {
    title: 'Clientes fiéis',
    text: 'Quem prova volta: muita gente repete o pedido em cada data especial do ano.',
  },
] as const
