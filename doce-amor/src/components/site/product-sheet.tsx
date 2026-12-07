import { Check, X } from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'
import { WhatsAppIcon } from '@/components/brand/icons'
import { Button } from '@/components/ui/button'
import { Drawer, DrawerClose, DrawerContent, DrawerDescription, DrawerTitle } from '@/components/ui/drawer'
import { Input } from '@/components/ui/input'
import { Switch } from '@/components/ui/switch'
import { Textarea } from '@/components/ui/textarea'
import { CATEGORIES, EXTRAS, MESSAGE_IDEAS, OCCASIONS, type ExtraId, type OccasionId } from '@/data/catalog'
import { CARD_DESIGNS, cardById } from '@/data/cards'
import { useIsDesktop } from '@/hooks/use-media-query'
import { money, priceLabel } from '@/lib/format'
import { cn } from '@/lib/utils'
import { productQuestion, quoteRequest, waLink } from '@/lib/whatsapp'
import { useProduct, type LiveProduct } from '@/store/admin'
import { useCart, type CardChoice } from '@/store/cart'
import { useUi } from '@/store/ui'
import { CardThumb } from './card-art'
import { FlipCardPreview } from './card-preview'
import { Chip, Field, Stepper, StepTitle } from './controls'

const MESSAGE_MAX = 240

const designFor = (occasion: OccasionId) => CARD_DESIGNS.find((d) => d.occasion === occasion)?.id ?? CARD_DESIGNS[0]!.id

/** Product details and customisation: bottom sheet on phones, side panel on desktop. */
export function ProductSheet() {
  const productId = useUi((s) => s.productId)
  const editKey = useUi((s) => s.editKey)
  const closeProduct = useUi((s) => s.closeProduct)
  const isDesktop = useIsDesktop()

  // Keep the last product on screen while the sheet slides away.
  const [view, setView] = useState({ id: productId, editKey })
  if (productId && (productId !== view.id || editKey !== view.editKey)) setView({ id: productId, editKey })
  const product = useProduct(view.id)

  return (
    <Drawer open={!!productId} onOpenChange={(open) => !open && closeProduct()} direction={isDesktop ? 'right' : 'bottom'}>
      <DrawerContent className="data-[vaul-drawer-direction=bottom]:h-[92svh] data-[vaul-drawer-direction=right]:sm:max-w-[33rem]">
        {product && <ProductForm key={`${product.id}:${view.editKey ?? 'novo'}`} product={product} editKey={view.editKey} />}
      </DrawerContent>
    </Drawer>
  )
}

function ProductForm({ product: p, editKey }: { product: LiveProduct; editKey: string | null }) {
  const lines = useCart((s) => s.lines)
  const draft = useCart((s) => s.cardDraft)
  const add = useCart((s) => s.add)
  const update = useCart((s) => s.update)
  const setLineQty = useCart((s) => s.setQty)
  const openCart = useCart((s) => s.setOpen)
  const closeProduct = useUi((s) => s.closeProduct)

  const editing = editKey ? lines.find((l) => l.key === editKey) : undefined
  const startOccasion: OccasionId = editing?.occasion ?? (draft ? cardById(draft.designId)?.occasion : undefined) ?? p.occasions[0] ?? 'so-porque-sim'

  const [occasion, setOccasion] = useState<OccasionId>(startOccasion)
  const [withCard, setWithCard] = useState(editing ? editing.card != null : true)
  const [card, setCard] = useState<CardChoice>(editing?.card ?? draft ?? { designId: designFor(startOccasion), message: '', to: '', from: '' })
  const [designPicked, setDesignPicked] = useState(Boolean(editing?.card ?? draft))
  const [extras, setExtras] = useState<ExtraId[]>(editing?.extras ?? [])
  const [notes, setNotes] = useState(editing?.notes ?? '')
  const [qty, setQty] = useState(editing?.qty ?? 1)
  const [flipped, setFlipped] = useState(false)

  const design = cardById(card.designId) ?? CARD_DESIGNS[0]!
  const quote = p.price == null
  const category = CATEGORIES.find((c) => c.id === p.category)
  const fromDraft = !editing && draft != null

  const pickOccasion = (o: OccasionId) => {
    setOccasion(o)
    if (!designPicked) setCard((c) => ({ ...c, designId: designFor(o) }))
  }
  const pickDesign = (id: string) => {
    setDesignPicked(true)
    setFlipped(false)
    setCard((c) => ({ ...c, designId: id }))
  }
  const toggleExtra = (id: ExtraId) => setExtras((xs) => (xs.includes(id) ? xs.filter((x) => x !== id) : [...xs, id]))

  const custom = () => ({
    occasion,
    card: withCard ? { ...card, message: card.message.trim(), to: card.to.trim(), from: card.from.trim() } : null,
    extras,
    notes: notes.trim(),
  })

  const submit = () => {
    if (editing) {
      update(editing.key, custom())
      setLineQty(editing.key, qty)
      closeProduct()
      toast.success('Alterações salvas')
      window.setTimeout(() => openCart(true), 320)
      return
    }
    add(p.id, custom(), qty)
    closeProduct()
    toast.success(`${p.name} na sacola`, {
      description: quote ? 'O valor é confirmado pela loja no WhatsApp.' : 'Quando terminar, é só abrir a sacola e enviar.',
      action: { label: 'Ver sacola', onClick: () => openCart(true) },
    })
  }

  return (
    <>
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain" data-vaul-no-drag>
        {/* Photo */}
        <div className="relative mx-4 mt-3 overflow-hidden rounded-[1.4rem] bg-linen md:mt-4">
          <img src={p.image.src} srcSet={p.image.srcSet} sizes="(min-width: 768px) 33rem, 100vw" alt={p.alt} className="aspect-[5/4] w-full object-cover" />
          <div className="absolute inset-x-0 top-0 flex items-start justify-between p-3">
            <span className="rounded-full bg-cream/92 px-3 py-1 text-[11.5px] font-semibold text-espresso shadow-sm backdrop-blur">{category?.label}</span>
            <DrawerClose asChild>
              <button type="button" className="grid size-10 place-items-center rounded-full bg-cream/92 text-espresso shadow-sm backdrop-blur transition hover:bg-white" aria-label="Fechar">
                <X className="size-5" />
              </button>
            </DrawerClose>
          </div>
          {p.badge && <span className="absolute bottom-3 left-3 rounded-full bg-espresso/85 px-3 py-1 text-[11.5px] font-semibold text-cream backdrop-blur">{p.badge}</span>}
        </div>

        <div className="px-5 pb-8 pt-5">
          <DrawerTitle className="font-display-soft text-[1.7rem] leading-[1.1] tracking-[-0.015em] text-espresso">{p.name}</DrawerTitle>
          <div className="mt-2 flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <span className="text-xl font-bold tracking-[-0.01em] text-espresso">{priceLabel(p.price)}</span>
            {p.serves && <span className="text-sm font-semibold text-caramel-ink">{p.serves}</span>}
            {!p.available && <span className="rounded-full bg-destructive/10 px-2.5 py-0.5 text-xs font-semibold text-destructive">Indisponível hoje</span>}
          </div>
          <DrawerDescription className="mt-2 text-[0.95rem] leading-relaxed">{p.tagline}</DrawerDescription>

          {/* What's inside */}
          <div className="mt-5 rounded-2xl border border-border bg-card p-4">
            <p className="text-[13px] font-bold text-espresso">{p.listKind === 'itens' ? 'Itens da caixa' : 'O que aparece na foto'}</p>
            <ul className="mt-2.5 grid grid-cols-2 gap-x-3 gap-y-1.5">
              {p.items.map((item) => (
                <li key={item} className="flex items-start gap-2 text-[13.5px] leading-snug text-cocoa">
                  <Check className="mt-0.5 size-3.5 shrink-0 text-caramel" strokeWidth={2.6} />
                  {item}
                </li>
              ))}
            </ul>
            <p className="mt-3 text-[12px] leading-snug text-muted-foreground">
              {p.listKind === 'itens'
                ? 'Lista do catálogo da loja. Algum item pode ser trocado por outro do mesmo valor, sempre combinado antes.'
                : 'A montagem pode variar um pouco conforme a disponibilidade; a loja confirma tudo com você.'}
            </p>
          </div>

          <div className="mt-7 space-y-8">
            {/* 1 · occasion */}
            <section className="space-y-3">
              <StepTitle n={1}>Qual a ocasião?</StepTitle>
              <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Ocasião">
                {OCCASIONS.map((o) => (
                  <Chip key={o.id} selected={occasion === o.id} onClick={() => pickOccasion(o.id)}>
                    {o.label}
                  </Chip>
                ))}
              </div>
            </section>

            {/* 2 · card */}
            <section className="space-y-4">
              <StepTitle
                n={2}
                aside={
                  <label className="flex items-center gap-2 text-[13px] font-semibold text-cocoa">
                    Incluir cartão
                    <Switch checked={withCard} onCheckedChange={setWithCard} aria-label="Incluir cartão com mensagem" />
                  </label>
                }
              >
                Cartão com a sua mensagem
              </StepTitle>

              {withCard ? (
                <>
                  {fromDraft && (
                    <p className="rounded-xl bg-accent/70 px-3 py-2 text-[12.5px] font-medium text-cocoa">Trouxemos o cartão que você escreveu no ateliê. Dá para mudar à vontade.</p>
                  )}
                  <div className="no-scrollbar -mx-5 flex gap-2.5 overflow-x-auto px-5 pb-1" role="radiogroup" aria-label="Modelo do cartão">
                    {CARD_DESIGNS.map((d) => (
                      <button
                        key={d.id}
                        type="button"
                        role="radio"
                        aria-checked={card.designId === d.id}
                        aria-label={`Cartão ${d.title}`}
                        onClick={() => pickDesign(d.id)}
                        className={cn(
                          'shrink-0 rounded-[11px] p-[3px] transition',
                          card.designId === d.id ? 'bg-[linear-gradient(135deg,#f3d382,#c9933f)] shadow-soft' : 'bg-transparent opacity-80 hover:opacity-100',
                        )}
                      >
                        <CardThumb design={d} className="w-[6.4rem] rounded-[8px]" >
                          <span className="block" style={{ aspectRatio: '1.42' }} />
                        </CardThumb>
                      </button>
                    ))}
                  </div>

                  <div className="mx-auto w-full max-w-[19rem]">
                    <FlipCardPreview design={design} message={card.message} to={card.to} from={card.from} flipped={flipped} onFlip={() => setFlipped((f) => !f)} />
                    <p className="mt-2 text-center text-[12px] text-muted-foreground">Toque no cartão para virar</p>
                  </div>

                  <Field
                    label="Mensagem"
                    htmlFor="pf-message"
                    hint={
                      <span className="flex justify-between gap-3">
                        <span>Escreva do seu jeito ou use uma ideia abaixo.</span>
                        <span className="tabular-nums">
                          {card.message.length}/{MESSAGE_MAX}
                        </span>
                      </span>
                    }
                  >
                    <Textarea
                      id="pf-message"
                      value={card.message}
                      maxLength={MESSAGE_MAX}
                      rows={3}
                      placeholder="Ex.: Bom dia, meu amor! Que o seu dia seja tão doce quanto você."
                      onFocus={() => setFlipped(true)}
                      onChange={(e) => setCard((c) => ({ ...c, message: e.target.value }))}
                    />
                  </Field>
                  <div className="flex flex-col gap-2">
                    {MESSAGE_IDEAS[occasion].map((idea) => (
                      <button
                        key={idea}
                        type="button"
                        onClick={() => {
                          setCard((c) => ({ ...c, message: idea }))
                          setFlipped(true)
                        }}
                        className="rounded-xl border border-dashed border-caramel/45 bg-accent/30 px-3 py-2 text-left text-[13px] leading-snug text-cocoa transition hover:border-caramel hover:bg-accent/60"
                      >
                        “{idea}”
                      </button>
                    ))}
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <Field label="Para" htmlFor="pf-to">
                      <Input id="pf-to" value={card.to} maxLength={40} placeholder="Nome de quem recebe" onFocus={() => setFlipped(true)} onChange={(e) => setCard((c) => ({ ...c, to: e.target.value }))} />
                    </Field>
                    <Field label="De" htmlFor="pf-from">
                      <Input id="pf-from" value={card.from} maxLength={40} placeholder="Quem envia" onFocus={() => setFlipped(true)} onChange={(e) => setCard((c) => ({ ...c, from: e.target.value }))} />
                    </Field>
                  </div>
                </>
              ) : (
                <p className="text-[13.5px] text-muted-foreground">Sem cartão. Se mudar de ideia, é só ligar a opção acima.</p>
              )}
            </section>

            {/* 3 · extras */}
            <section className="space-y-3">
              <StepTitle n={3}>Quer adicionar algo?</StepTitle>
              <div className="flex flex-wrap gap-2">
                {EXTRAS.map((x) => (
                  <Chip key={x.id} mode="toggle" selected={extras.includes(x.id)} onClick={() => toggleExtra(x.id)} hint={x.hint}>
                    {x.label}
                  </Chip>
                ))}
              </div>
              <p className="text-[12.5px] text-muted-foreground">O valor dos adicionais é confirmado pela loja no WhatsApp.</p>
            </section>

            {/* 4 · notes */}
            <section className="space-y-3">
              <StepTitle n={4}>Algum detalhe?</StepTitle>
              <Textarea value={notes} maxLength={300} rows={2} aria-label="Observações para a loja" placeholder="Ex.: sem lactose, trocar o suco de laranja por uva, cores do laço…" onChange={(e) => setNotes(e.target.value)} />
            </section>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="border-t border-border bg-background/95 px-4 pb-[max(0.9rem,env(safe-area-inset-bottom))] pt-3 backdrop-blur">
        {quote ? (
          <div className="grid gap-2">
            <Button variant="whatsapp" size="lg" asChild>
              <a href={waLink(quoteRequest(p))} target="_blank" rel="noopener noreferrer">
                <WhatsAppIcon size={18} />
                Pedir orçamento no WhatsApp
              </a>
            </Button>
            <Button variant="outline" size="default" onClick={submit} disabled={!p.available}>
              {editing ? 'Salvar alterações' : 'Incluir na sacola (valor sob consulta)'}
            </Button>
          </div>
        ) : (
          <div className="flex items-center gap-3">
            <Stepper value={qty} onChange={setQty} />
            <Button size="lg" className="min-w-0 flex-1" onClick={submit} disabled={!p.available}>
              <span className="truncate">{editing ? 'Salvar' : 'Adicionar'}</span>
              <span className="opacity-55">·</span>
              <span className="tabular-nums">{money((p.price ?? 0) * qty)}</span>
            </Button>
          </div>
        )}
        <a
          href={waLink(productQuestion(p))}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-2 flex items-center justify-center gap-1.5 py-1 text-[13px] font-semibold text-whatsapp-ink underline-offset-4 hover:underline"
        >
          <WhatsAppIcon size={15} />
          {p.available ? 'Tirar uma dúvida sobre esta cesta' : 'Indisponível hoje: pedir uma sugestão parecida'}
        </a>
      </div>
    </>
  )
}
