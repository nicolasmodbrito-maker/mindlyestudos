import { Check } from 'lucide-react'
import { WhatsAppIcon } from '@/components/brand/icons'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog'
import { useUi } from '@/store/ui'

/** Shown after the order goes to WhatsApp, with a way back in if the app did not open. */
export function OrderSentDialog() {
  const id = useUi((s) => s.sentOrderId)
  const link = useUi((s) => s.sentLink)
  const setSent = useUi((s) => s.setSent)

  return (
    <Dialog open={!!id} onOpenChange={(open) => !open && setSent(null)}>
      <DialogContent className="justify-items-center gap-3 px-6 pb-6 pt-8 text-center sm:max-w-[25rem]">
        <span className="relative grid size-16 place-items-center rounded-full bg-whatsapp/12 text-whatsapp-ink">
          <span className="absolute inset-0 animate-pulse-ring rounded-full bg-whatsapp/20" />
          <Check className="relative size-8" strokeWidth={2.4} />
        </span>
        <DialogTitle className="font-display-soft mt-2 text-[1.6rem] text-espresso">Pedido pronto para enviar!</DialogTitle>
        <DialogDescription className="text-[0.95rem] leading-relaxed">
          Abrimos o WhatsApp da Doce Amor com o pedido <strong className="font-semibold text-espresso">{id}</strong> já escrito. É só tocar em enviar: a loja confirma a entrega e o pagamento por lá.
        </DialogDescription>
        <div className="mt-3 grid w-full gap-2">
          {link && (
            <Button variant="whatsapp" size="lg" asChild>
              <a href={link} target="_blank" rel="noopener noreferrer">
                <WhatsAppIcon size={19} />
                Abrir o WhatsApp de novo
              </a>
            </Button>
          )}
          <Button variant="ghost" onClick={() => setSent(null)}>
            Continuar no site
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
