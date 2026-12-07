import { BookOpen, Clock3, Phone } from 'lucide-react'
import { WhatsAppIcon } from '@/components/brand/icons'
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion'
import { Button } from '@/components/ui/button'
import { STORE } from '@/data/store-info'
import { waLink } from '@/lib/whatsapp'
import { SectionHeading } from './section'

const QUESTIONS = [
  {
    q: 'Como faço o pedido?',
    a: 'Escolha a cesta no catálogo, personalize ocasião, cartão e adicionais e coloque na sacola. No final, informe a entrega e seus dados: o pedido abre pronto no WhatsApp da loja, é só enviar.',
  },
  {
    q: 'Vocês entregam em quais regiões?',
    a: 'Em Goiânia e em Águas Lindas de Goiás. Para outros bairros ou cidades próximas, chame no WhatsApp que a loja confirma se consegue entregar.',
  },
  {
    q: 'Dá para entregar bem cedinho, antes da pessoa acordar?',
    a: 'Sim, essa é a ideia de uma cesta de café da manhã! Escolha o período “Bem cedinho” e a loja confirma o horário com você pelo WhatsApp.',
  },
  {
    q: 'Com quanto tempo de antecedência devo pedir?',
    a: 'Quanto antes, melhor, principalmente em datas comemorativas. Para pedidos para o mesmo dia, chame no WhatsApp para a loja confirmar a disponibilidade.',
  },
  {
    q: 'Posso mudar algum item da cesta?',
    a: 'Na maioria dos casos, sim. Use o campo de observações na hora de personalizar (ex.: sem lactose, trocar o suco). A loja confirma as trocas antes de montar.',
  },
  {
    q: 'A entrega pode ser surpresa?',
    a: 'Pode. Deixe marcada a opção “É surpresa” e informe um ponto de referência: a loja não avisa a pessoa antes da entrega.',
  },
  {
    q: 'Quanto custa a entrega e como pago?',
    a: 'A taxa depende do endereço e é informada pela loja no WhatsApp, junto com a confirmação do pagamento. Você pode indicar sua preferência (Pix, cartão ou dinheiro) no pedido.',
  },
  {
    q: 'O que significa “sob consulta”?',
    a: 'São criações montadas sob encomenda, como box de luxo e caixotes temáticos. O valor muda conforme os itens escolhidos, então a loja faz o orçamento pelo WhatsApp.',
  },
]

export function Faq() {
  return (
    <section id="duvidas" className="bg-linen/60 py-20 sm:py-28">
      <div className="mx-auto grid max-w-6xl gap-12 px-4 sm:px-6 lg:grid-cols-[1.35fr_0.9fr] lg:gap-16">
        <div>
          <SectionHeading eyebrow="Dúvidas" title={<>Perguntas que sempre aparecem.</>} />
          <Accordion type="single" collapsible className="mt-8 rounded-[1.6rem] border border-border bg-card px-5 sm:px-7">
            {QUESTIONS.map((item, i) => (
              <AccordionItem key={item.q} value={`q${i}`}>
                <AccordionTrigger className="text-espresso">{item.q}</AccordionTrigger>
                <AccordionContent>{item.a}</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>

        <aside className="lg:pt-24">
          <div className="sticky top-24 rounded-[1.8rem] bg-espresso p-7 text-cream shadow-lift">
            <p className="font-display-soft text-[1.6rem] font-semibold leading-tight">Ainda ficou com dúvida?</p>
            <p className="mt-2 text-[0.95rem] leading-relaxed text-cream/75">Fale direto com a loja. O atendimento é 24 horas, inclusive para montar uma cesta do seu jeito.</p>
            <div className="mt-6 grid gap-2.5">
              <Button variant="whatsapp" size="lg" asChild>
                <a href={waLink('Olá, Doce Amor! Tenho uma dúvida sobre as cestas.')} target="_blank" rel="noopener noreferrer">
                  <WhatsAppIcon size={18} />
                  Perguntar no WhatsApp
                </a>
              </Button>
              <Button variant="outline" size="lg" className="border-cream/20 bg-transparent text-cream hover:border-cream/40 hover:bg-cream/10" asChild>
                <a href={STORE.catalogUrl} target="_blank" rel="noopener noreferrer">
                  <BookOpen className="size-[18px]" />
                  Ver catálogo no WhatsApp
                </a>
              </Button>
            </div>
            <div className="mt-6 grid gap-2 border-t border-cream/12 pt-5 text-sm text-cream/75">
              <a href={STORE.phoneHref} className="flex items-center gap-2.5 hover:text-cream">
                <Phone className="size-4 text-honey" />
                {STORE.phoneDisplay}
              </a>
              <p className="flex items-center gap-2.5">
                <Clock3 className="size-4 text-honey" />
                {STORE.hours}
              </p>
            </div>
          </div>
        </aside>
      </div>
    </section>
  )
}
