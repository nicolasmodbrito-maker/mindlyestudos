/**
 * The shop's catalog, as published on its WhatsApp catalog: names, prices and
 * what goes in each box. "Sob encomenda" pieces come from the shop's Google
 * and Instagram photos and are quoted case by case.
 */

const files = import.meta.glob<string>('../assets/products/*.webp', {
  eager: true,
  query: '?url',
  import: 'default',
})

export type ProductImage = { src: string; srcSet: string; sizes: string }

function image(name: string): ProductImage {
  const small = files[`../assets/products/${name}-480.webp`]
  const large = files[`../assets/products/${name}-960.webp`]
  if (!small || !large) throw new Error(`Missing product image: ${name}`)
  return {
    src: small,
    srcSet: `${small} 480w, ${large} 960w`,
    sizes: '(min-width: 1024px) 22rem, (min-width: 640px) 33vw, 50vw',
  }
}

export type CategoryId = 'cafe-gourmet' | 'cafe-da-manha' | 'presentes' | 'sob-encomenda'

export const CATEGORIES: { id: CategoryId; label: string; blurb: string }[] = [
  { id: 'cafe-gourmet', label: 'Café Gourmet', blurb: 'Caixotes de madeira com café da manhã caprichado.' },
  { id: 'cafe-da-manha', label: 'Café da manhã', blurb: 'Caixas Delícia completas, com cada item listado.' },
  { id: 'presentes', label: 'Presentes', blurb: 'Pelúcias, balões, flores, chocolates e vinho.' },
  { id: 'sob-encomenda', label: 'Sob encomenda', blurb: 'Mais criações da casa, com valor sob consulta.' },
]

export type OccasionId = 'aniversario' | 'bom-dia' | 'amor' | 'maes' | 'agradecimento' | 'so-porque-sim'

export const OCCASIONS: { id: OccasionId; label: string }[] = [
  { id: 'aniversario', label: 'Aniversário' },
  { id: 'bom-dia', label: 'Bom dia' },
  { id: 'amor', label: 'Amor' },
  { id: 'maes', label: 'Mães' },
  { id: 'agradecimento', label: 'Agradecimento' },
  { id: 'so-porque-sim', label: 'Só porque sim' },
]

export type Product = {
  id: string
  name: string
  category: CategoryId
  /** Reais; null when the piece is quoted on request. */
  price: number | null
  image: ProductImage
  alt: string
  tagline: string
  /** "itens" = the official list from the catalog; "foto" = what the photo shows. */
  listKind: 'itens' | 'foto'
  items: string[]
  serves?: string
  badge?: string
  occasions: OccasionId[]
}

export const PRODUCTS: Product[] = [
  // --- Café Gourmet ----------------------------------------------------------
  {
    id: 'cafe-especial-flor',
    name: 'Café especial com flor',
    category: 'cafe-gourmet',
    price: 198,
    image: image('cafe-especial-flor'),
    alt: 'Caixote de madeira com suco, uvas, bolo, brigadeiros, pães de queijo e um buquê de flores laranja',
    tagline: 'Um começo de dia mais especial, com flores do campo no caixote.',
    listKind: 'foto',
    items: ['Suco', 'Uvas', 'Bolo', 'Brigadeiros', 'Pão de queijo', 'Pães e croissant', 'Buquê de flores', 'Caixote de madeira'],
    badge: 'Com flores',
    occasions: ['bom-dia', 'aniversario', 'amor', 'maes'],
  },
  {
    id: 'cafe-especial',
    name: 'Café especial',
    category: 'cafe-gourmet',
    price: 179,
    image: image('cafe-especial'),
    alt: 'Caixote de madeira com suco, pães, croissant, queijo, pães de queijo, rosquinhas e geleia',
    tagline: 'O clássico caixote de café da manhã para quem você ama.',
    listKind: 'foto',
    items: ['Suco', 'Pães variados', 'Croissant', 'Queijo', 'Pão de queijo', 'Rosquinhas', 'Geleia', 'Caixote de madeira'],
    occasions: ['bom-dia', 'aniversario', 'agradecimento', 'so-porque-sim'],
  },

  // --- Café da manhã ---------------------------------------------------------
  {
    id: 'cafe-delicia-decorada',
    name: 'Café Delícia decorada',
    category: 'cafe-da-manha',
    price: 195,
    image: image('cafe-delicia-decorada'),
    alt: 'Caixa Delícia Decorada com croissant, pães de queijo, frutas, doces e uma cortina de cartões',
    tagline: 'Caixa Delícia Decorada, com cortina de cartões e muito sabor.',
    listKind: 'itens',
    items: ['Croissant', 'Bolo', 'Cookies', 'Pão de queijo', 'Suco', 'Iogurte', 'Biscoito', 'Pão de mel', 'Torrada', 'Chocolate', 'Capuccino', 'Frutas', 'Cortina de cartões'],
    badge: 'Decorada',
    occasions: ['bom-dia', 'aniversario', 'amor', 'maes'],
  },
  {
    id: 'cafe-feliz-aniversario',
    name: 'Café Feliz aniversário',
    category: 'cafe-da-manha',
    price: 239,
    image: image('cafe-feliz-aniversario'),
    alt: 'Caixa de café da manhã com cartão de feliz aniversário, frutas, croissant, brioche e papel de seda pink',
    tagline: 'Caixa Delícia de aniversário, com caneca e cartão.',
    listKind: 'itens',
    items: ['Bolo', 'Croissant', 'Suco', 'Iogurte', 'Pão de mel', 'Pão de queijo', 'Brioche', 'Frutas', 'Waffle', 'Capuccino', 'Caneca', 'Cartão'],
    badge: 'Aniversário',
    occasions: ['aniversario'],
  },
  {
    id: 'cafe-bom-dia',
    name: 'Café Bom Dia',
    category: 'cafe-da-manha',
    price: 175,
    image: image('cafe-bom-dia'),
    alt: 'Caixa Bom Dia com suco, frutas, peito de peru, croissant, queijinho e cartão Feliz Dia',
    tagline: 'Caixa Bom Dia: doce e salgado na medida certa.',
    listKind: 'itens',
    items: ['Bolo', 'Suco', 'Croissant', 'Frutas', 'Queijinho Polenguinho', 'Peito de peru', 'Torradas', 'Capuccino', 'Pão de queijo', 'Chocolate'],
    occasions: ['bom-dia', 'agradecimento', 'so-porque-sim', 'amor'],
  },
  {
    id: 'cesta-familia',
    name: 'Cesta Família',
    category: 'cafe-da-manha',
    price: 298,
    image: image('cesta-familia'),
    alt: 'Caixa Delícia Família farta, com bolo, croissants, frutas, pães de queijo e capuccino',
    tagline: 'Caixa Delícia Família, farta para até 4 pessoas.',
    listKind: 'itens',
    items: ['Bolo médio', 'Suco médio', 'Croissant', 'Brioche', 'Peito de peru', 'Frutas', 'Pão de queijo', 'Capuccino', 'Chocolate', 'Iogurte', 'Wafer', 'Caneca', 'Cartão'],
    serves: 'Serve até 4 pessoas',
    badge: 'Para 4',
    occasions: ['maes', 'aniversario', 'agradecimento', 'bom-dia'],
  },

  // --- Presentes -------------------------------------------------------------
  {
    id: 'envelope-do-amor',
    name: 'Envelope do amor com vinho e Ferrero Grande',
    category: 'presentes',
    price: 260,
    image: image('envelope-do-amor'),
    alt: 'Caixa envelope preta e vermelha com vinho, Ferrero Rocher grande, chocolates, rosas e balão de aniversário',
    tagline: 'Caixa envelope com vinho, Ferrero Rocher grande e balão.',
    listKind: 'foto',
    items: ['Vinho', 'Ferrero Rocher grande', 'Chocolates', 'Balão metalizado', 'Flores', 'Caixa envelope'],
    badge: 'Com vinho',
    occasions: ['aniversario', 'amor'],
  },
  {
    id: 'love',
    name: 'Love',
    category: 'presentes',
    price: 230,
    image: image('love'),
    alt: 'Ursinho de pelúcia branco com balão de coração “Te amo”, flores vermelhas e Ferrero Rocher',
    tagline: 'Balão “Te amo”, ursinho, flores e Ferrero Rocher.',
    listKind: 'foto',
    items: ['Balão de coração “Te amo”', 'Urso de pelúcia', 'Flores vermelhas', 'Ferrero Rocher'],
    occasions: ['amor'],
  },
  {
    id: 'te-amo',
    name: 'Te amo',
    category: 'presentes',
    price: 210,
    image: image('box-urso-apaixonado'),
    alt: 'Caixa presente vermelha com urso de pelúcia, balão “Te amo” e seleção de chocolates',
    tagline: 'Caixa vermelha com urso de pelúcia, balão e chocolates.',
    listKind: 'foto',
    items: ['Urso de pelúcia', 'Balão “Te amo”', 'Chocolates sortidos', 'Ferrero Rocher', 'Caixa presente'],
    occasions: ['amor', 'so-porque-sim'],
  },
  {
    id: 'fofura-pink',
    name: 'Fofura pink',
    category: 'presentes',
    price: 210,
    image: image('fofura-pink'),
    alt: 'Ursinho branco com laço rosa, balões rosa, Ferrero Rocher e caneca em caixa rosa',
    tagline: 'Tons de rosa, ursinho, balões, caneca e Ferrero Rocher.',
    listKind: 'foto',
    items: ['Urso de pelúcia', 'Balões rosa', 'Ferrero Rocher', 'Caneca', 'Caixa rosa'],
    badge: 'Rosa',
    occasions: ['aniversario', 'maes', 'amor'],
  },
  {
    id: 'mimo-especial',
    name: 'Mimo especial',
    category: 'presentes',
    price: 149,
    image: image('mimo-especial'),
    alt: 'Mimos com balão de coração vermelho, ursinho de pelúcia e torre de Ferrero Rocher',
    tagline: 'Balão de coração, ursinho e torre de Ferrero Rocher.',
    listKind: 'foto',
    items: ['Balão de coração', 'Ursinho de pelúcia', 'Ferrero Rocher', 'Laço'],
    occasions: ['amor', 'agradecimento', 'so-porque-sim'],
  },
  {
    id: 'cesta-chocolate',
    name: 'Cesta chocolate',
    category: 'presentes',
    price: 149,
    image: image('cesta-chocolate'),
    alt: 'Bandeja de madeira com KitKat, Ferrero Rocher, Nutella e chocolates sortidos',
    tagline: 'Bandeja de chocolates para um dia leve e doce.',
    listKind: 'foto',
    items: ['KitKat', 'Ferrero Rocher', 'Nutella', 'Chocolates sortidos', 'Bandeja de madeira', 'Cartão'],
    occasions: ['bom-dia', 'agradecimento', 'so-porque-sim', 'aniversario'],
  },

  // --- Sob encomenda (quoted) -------------------------------------------------
  {
    id: 'caixote-happy-hour',
    name: 'Caixote Happy Hour',
    category: 'sob-encomenda',
    price: null,
    image: image('caixote-happy-hour'),
    alt: 'Caixote de madeira com cervejas long neck, salgadinhos, amendoim e laço dourado',
    tagline: 'Cervejas, petiscos e laço dourado para brindar.',
    listKind: 'foto',
    items: ['Cervejas long neck', 'Salgadinhos', 'Amendoim', 'Laço de cetim', 'Caixote de madeira'],
    occasions: ['aniversario', 'agradecimento', 'so-porque-sim'],
  },
  {
    id: 'caixote-chocolates',
    name: 'Caixote de chocolates com pelúcia',
    category: 'sob-encomenda',
    price: null,
    image: image('caixote-doce-amor'),
    alt: 'Caixote com ursinho de pelúcia, Ferrero Rocher, Nutella, KitKat e chocolates sortidos',
    tagline: 'Ursinho e uma montanha de chocolates no caixote.',
    listKind: 'foto',
    items: ['Ursinho de pelúcia', 'Ferrero Rocher', 'Nutella', 'KitKat', 'Chocolates sortidos', 'Laço dourado'],
    occasions: ['amor', 'aniversario', 'so-porque-sim'],
  },
  {
    id: 'cesta-vime-love',
    name: 'Cesta de vime Love',
    category: 'sob-encomenda',
    price: null,
    image: image('cesta-ursinho-love'),
    alt: 'Cesta de vime com fita vermelha, ursinho Love e chocolates sortidos',
    tagline: 'Cesta de vime com ursinho e chocolates sortidos.',
    listKind: 'foto',
    items: ['Cesta de vime', 'Ursinho Love', 'Chocolates sortidos', 'Fita de cetim'],
    occasions: ['amor', 'maes'],
  },
  {
    id: 'box-love',
    name: 'Box Love rosé',
    category: 'sob-encomenda',
    price: null,
    image: image('box-love'),
    alt: 'Box rosa com almofada de coração Love, Ferrero Rocher e chocolates',
    tagline: 'Box rosa com almofada “Love” e chocolates finos.',
    listKind: 'foto',
    items: ['Almofada coração “Love”', 'Ferrero Rocher', 'Chocolates', 'Box rosa com tag'],
    occasions: ['amor', 'maes'],
  },
  {
    id: 'box-luxo-rose',
    name: 'Box de luxo rosé',
    category: 'sob-encomenda',
    price: null,
    image: image('box-luxo-rose'),
    alt: 'Box rosé com urso branco, balões rosé e dourados, flores e mimos',
    tagline: 'Urso, balões rosé, flores e mimos num box de luxo.',
    listKind: 'foto',
    items: ['Urso de pelúcia', 'Balões rosé', 'Flores', 'Doces e mimos', 'Box de luxo'],
    badge: 'Luxo',
    occasions: ['aniversario', 'maes', 'amor'],
  },
  {
    id: 'cesta-palha-cafe',
    name: 'Cesta de palha com café',
    category: 'sob-encomenda',
    price: null,
    image: image('cesta-cafe-flores'),
    alt: 'Cesta de palha com laço rosé e café da manhã',
    tagline: 'Café da manhã na cesta de palha com laço rosé.',
    listKind: 'foto',
    items: ['Cesta de palha', 'Café da manhã', 'Laço rosé'],
    occasions: ['bom-dia', 'maes'],
  },
]

export const productById = (id: string) => PRODUCTS.find((p) => p.id === id)

/** Paid extras the shop can add; prices are confirmed in the chat. */
export const EXTRAS = [
  { id: 'balao', label: 'Balão metalizado', hint: '“Te amo”, “Feliz aniversário”…' },
  { id: 'flores', label: 'Flores', hint: 'buquê ou arranjo' },
  { id: 'pelucia', label: 'Pelúcia', hint: 'ursinho' },
  { id: 'caneca', label: 'Caneca', hint: 'personalizada' },
  { id: 'chocolates', label: 'Chocolates extras', hint: 'Ferrero, KitKat…' },
  { id: 'vinho', label: 'Vinho', hint: 'tinto ou espumante' },
] as const

export type ExtraId = (typeof EXTRAS)[number]['id']

export const PERIODS = [
  { id: 'cedinho', label: 'Bem cedinho', hint: '5h – 7h' },
  { id: 'manha', label: 'Manhã', hint: '7h – 11h' },
  { id: 'tarde', label: 'Tarde', hint: '12h – 17h' },
  { id: 'noite', label: 'Noite', hint: '18h – 22h' },
] as const

export type PeriodId = (typeof PERIODS)[number]['id']

export const PAYMENTS = ['Pix', 'Cartão', 'Dinheiro'] as const
export type Payment = (typeof PAYMENTS)[number]

export const CITIES = ['Goiânia', 'Águas Lindas de Goiás'] as const
export type City = (typeof CITIES)[number]

/** Ready-to-use card messages, by occasion. */
export const MESSAGE_IDEAS: Record<OccasionId, string[]> = {
  aniversario: [
    'Feliz aniversário! Que o seu novo ciclo seja doce como este café da manhã. Te amo!',
    'Hoje o dia é todo seu. Parabéns por ser essa pessoa incrível!',
  ],
  'bom-dia': [
    'Bom dia, meu amor! Que o seu dia comece com carinho e termine com um sorriso.',
    'Acordei pensando em você. Tenha um dia lindo!',
  ],
  amor: [
    'Você é o meu lugar favorito. Te amo hoje e sempre!',
    'Cada dia ao seu lado é um presente. Obrigado por existir.',
  ],
  maes: [
    'Mãe, obrigado por cada abraço e cada café. Te amo!',
    'Para a melhor mãe do mundo, com todo o meu amor.',
  ],
  agradecimento: [
    'Obrigado por tudo! Este mimo é só um pedacinho da minha gratidão.',
    'Gratidão por ter você por perto. Você faz a diferença!',
  ],
  'so-porque-sim': [
    'Nenhum motivo especial: só vontade de ver você sorrir.',
    'Lembrei de você e resolvi adoçar o seu dia.',
  ],
}
