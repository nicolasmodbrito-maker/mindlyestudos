import { CalendarHeart, Gift, PenLine, Send } from 'lucide-react'
import { Bow } from '@/components/brand/icons'
import { Reveal, SectionHeading } from './section'

const STEPS = [
  { icon: Gift, title: 'Escolha a cesta', text: 'Café da manhã, box de presente ou uma criação sob encomenda. Todas com os itens listados.' },
  { icon: PenLine, title: 'Escreva o cartão', text: 'Escolha o modelo e escreva a mensagem. Dá para ver como fica antes de pedir.' },
  { icon: CalendarHeart, title: 'Diga quando e onde', text: 'Data, período e endereço. Se for surpresa, a loja não avisa ninguém antes.' },
  { icon: Send, title: 'Envie pelo WhatsApp', text: 'O pedido chega pronto para a loja, que confirma a entrega e o pagamento.' },
]

export function HowItWorks() {
  return (
    <section className="relative bg-linen py-20 sm:py-28">
      <div className="paper-grain pointer-events-none absolute inset-0 opacity-70" />
      <div className="relative mx-auto max-w-6xl px-4 sm:px-6">
        <SectionHeading eyebrow="Como pedir" align="center" title={<>Do clique ao <span className="whitespace-nowrap">bom-dia</span>, em quatro passos.</>}>
          Sem cadastro e sem complicação: você monta tudo aqui e a conversa segue no WhatsApp da loja.
        </SectionHeading>
        <ol className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-5">
          {STEPS.map((s, i) => (
            <li key={s.title}>
              <Reveal delay={i * 90} className="h-full">
                <div className="relative h-full rounded-[1.6rem] border border-espresso/8 bg-card p-6 shadow-soft">
                  <span className="font-script absolute right-5 top-3 text-[3.2rem] leading-none text-caramel/35">{i + 1}</span>
                  <span className="grid size-12 place-items-center rounded-2xl bg-accent text-caramel-ink">
                    <s.icon className="size-[22px]" strokeWidth={1.8} />
                  </span>
                  <h3 className="font-display-soft mt-5 text-[1.25rem] font-semibold text-espresso">{s.title}</h3>
                  <p className="mt-2 text-[0.94rem] leading-relaxed text-muted-foreground">{s.text}</p>
                </div>
              </Reveal>
            </li>
          ))}
        </ol>
        <div className="mt-10 flex justify-center" aria-hidden="true">
          <Bow width={72} height={40} />
        </div>
      </div>
    </section>
  )
}
