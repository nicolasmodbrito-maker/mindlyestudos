import type { OccasionId } from './catalog'

export type CardTheme = 'sunrise' | 'confetti' | 'love' | 'floral' | 'kraft' | 'night'

export type CardDesign = {
  id: string
  title: string
  kicker: string
  theme: CardTheme
  occasion: OccasionId
}

/** The message cards a client can pick for any basket. */
export const CARD_DESIGNS: CardDesign[] = [
  { id: 'bom-dia', title: 'Bom dia, amor', kicker: 'para começar o dia', theme: 'sunrise', occasion: 'bom-dia' },
  { id: 'aniversario', title: 'Feliz aniversário', kicker: 'um dia todo seu', theme: 'confetti', occasion: 'aniversario' },
  { id: 'te-amo', title: 'Eu te amo', kicker: 'hoje e sempre', theme: 'love', occasion: 'amor' },
  { id: 'maes', title: 'Para a melhor mãe', kicker: 'com todo carinho', theme: 'floral', occasion: 'maes' },
  { id: 'obrigado', title: 'Obrigado', kicker: 'por tudo, de coração', theme: 'kraft', occasion: 'agradecimento' },
  { id: 'so-porque-sim', title: 'Só porque sim', kicker: 'sem data marcada', theme: 'night', occasion: 'so-porque-sim' },
]

export const cardById = (id: string | undefined) => CARD_DESIGNS.find((c) => c.id === id)
