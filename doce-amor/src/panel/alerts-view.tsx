import { Bell, FlaskConical, MonitorSmartphone, Volume2 } from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Switch } from '@/components/ui/switch'
import { EMPTY_CHECKOUT } from '@/store/cart'
import { useAdmin } from '@/store/admin'
import { useOrders, type Order } from '@/store/orders'
import { todayISO } from '@/lib/format'
import { alertNewOrder, askNotifications, chime, notifyState, type NotifyState } from './alerts'

const NOTIFY_TEXT: Record<NotifyState, string> = {
  granted: 'Permitido neste navegador.',
  default: 'Ao ligar, o navegador pede sua permissão.',
  denied: 'Bloqueado nas configurações do navegador. Libere as notificações deste site para usar.',
  unsupported: 'Este navegador não mostra notificações de sites.',
}

function simulatedOrder(): Order {
  const n = Math.floor(100 + Math.random() * 900)
  return {
    id: `DA-SIM-${n}`,
    createdAt: new Date().toISOString(),
    demo: true,
    seen: false,
    status: 'novo',
    subtotal: 198,
    hasQuote: false,
    lines: [
      {
        productId: 'cafe-especial-flor',
        name: 'Café especial com flor',
        price: 198,
        qty: 1,
        occasion: 'bom-dia',
        card: { designId: 'bom-dia', message: 'Bom dia, meu amor! Que o seu dia seja tão doce quanto você.', to: 'Camila', from: 'Thiago' },
        extras: ['balao'],
        notes: '',
      },
    ],
    checkout: {
      ...EMPTY_CHECKOUT,
      recipientName: 'Camila (simulação)',
      date: todayISO(1),
      period: 'cedinho',
      district: 'Setor Marista',
      address: 'Rua de teste, 10',
      customerName: 'Thiago (simulação)',
      customerPhone: '(62) 90000-0002',
      payment: 'Pix',
    },
  }
}

export function AlertsView() {
  const sound = useAdmin((s) => s.sound)
  const notify = useAdmin((s) => s.notify)
  const setSound = useAdmin((s) => s.setSound)
  const setNotify = useAdmin((s) => s.setNotify)
  const place = useOrders((s) => s.place)
  const seedDemo = useOrders((s) => s.seedDemo)
  const clearDemo = useOrders((s) => s.clearDemo)
  const demoCount = useOrders((s) => s.orders.filter((o) => o.demo).length)
  const [permission, setPermission] = useState<NotifyState>(notifyState)

  const toggleNotify = async (on: boolean) => {
    if (!on) return setNotify(false)
    const state = await askNotifications()
    setPermission(state)
    setNotify(state === 'granted')
    if (state !== 'granted') toast.error('Notificações não liberadas', { description: NOTIFY_TEXT[state] })
  }

  const simulate = () => {
    const order = simulatedOrder()
    place(order)
    alertNewOrder(order)
  }

  return (
    <section aria-label="Avisos" className="grid grid-cols-1 gap-4 lg:grid-cols-2">
      <div className="grid content-start gap-3">
        <div className="rounded-[1.4rem] border border-border bg-card p-5">
          <div className="flex items-start justify-between gap-4">
            <div className="flex gap-3">
              <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-accent text-caramel-ink">
                <Volume2 className="size-5" />
              </span>
              <div>
                <p className="font-bold text-espresso">Som de pedido novo</p>
                <p className="mt-0.5 text-[13px] text-muted-foreground">Um toque suave quando um pedido chega, com o painel aberto.</p>
              </div>
            </div>
            <Switch checked={sound} onCheckedChange={setSound} aria-label="Som de pedido novo" />
          </div>
          <Button variant="outline" size="sm" className="mt-4" onClick={chime}>
            Ouvir o som
          </Button>
        </div>

        <div className="rounded-[1.4rem] border border-border bg-card p-5">
          <div className="flex items-start justify-between gap-4">
            <div className="flex gap-3">
              <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-accent text-caramel-ink">
                <Bell className="size-5" />
              </span>
              <div>
                <p className="font-bold text-espresso">Notificação do navegador</p>
                <p className="mt-0.5 text-[13px] text-muted-foreground">Aparece mesmo com a aba do painel em segundo plano (no computador).</p>
                <p className="mt-1.5 text-[12.5px] font-medium text-cocoa">{NOTIFY_TEXT[permission]}</p>
              </div>
            </div>
            <Switch checked={notify} onCheckedChange={toggleNotify} disabled={permission === 'unsupported'} aria-label="Notificação do navegador" />
          </div>
        </div>
      </div>

      <div className="grid content-start gap-3">
        <div className="rounded-[1.4rem] border border-border bg-card p-5">
          <div className="flex gap-3">
            <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-accent text-caramel-ink">
              <FlaskConical className="size-5" />
            </span>
            <div>
              <p className="font-bold text-espresso">Testar</p>
              <p className="mt-0.5 text-[13px] text-muted-foreground">Simule um pedido para ver o aviso, ou carregue exemplos para explorar o painel.</p>
            </div>
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            <Button size="sm" onClick={simulate}>
              Simular pedido novo
            </Button>
            <Button variant="outline" size="sm" onClick={seedDemo}>
              Carregar exemplos
            </Button>
            <Button variant="ghost" size="sm" disabled={!demoCount} onClick={clearDemo}>
              Remover exemplos{demoCount ? ` (${demoCount})` : ''}
            </Button>
          </div>
        </div>

        <div className="rounded-[1.4rem] bg-espresso p-5 text-cream">
          <div className="flex gap-3">
            <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-cream/10 text-honey">
              <MonitorSmartphone className="size-5" />
            </span>
            <div className="text-[13.5px] leading-relaxed text-cream/80">
              <p className="font-bold text-cream">Como funciona nesta prévia</p>
              <p className="mt-1">
                Todo pedido feito no site abre no WhatsApp da loja. Nesta prévia, ele também aparece aqui quando o site e o painel estão abertos no mesmo navegador: abra o site em outra aba, faça um pedido de teste e veja o aviso chegar.
              </p>
              <p className="mt-2">Na versão final, os pedidos de todos os clientes chegam ao painel em qualquer aparelho, com aviso no celular.</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
