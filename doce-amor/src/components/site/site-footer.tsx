import { BookOpen, Clock3, Lock, MapPin, Phone } from 'lucide-react'
import { FacebookIcon, InstagramIcon, WhatsAppIcon } from '@/components/brand/icons'
import { Wordmark } from '@/components/brand/logo'
import { STORE } from '@/data/store-info'
import { GREETING, waLink } from '@/lib/whatsapp'
import { NAV_LINKS } from './hero'

const YEAR = new Date().getFullYear()

export function SiteFooter() {
  return (
    <footer className="bg-espresso pb-28 pt-16 text-cream/80 md:pb-10">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.3fr_0.8fr_1fr_1.1fr]">
          <div>
            <Wordmark tone="cream" className="text-[22px]" />
            <p className="font-display-soft mt-5 max-w-[24ch] text-[1.15rem] italic leading-snug text-cream/85">{STORE.slogan}</p>
            <div className="mt-6 flex gap-2.5">
              <a href={STORE.instagram.url} target="_blank" rel="noopener noreferrer" aria-label={`Instagram ${STORE.instagram.handle}`} className="grid size-11 place-items-center rounded-full border border-cream/15 text-cream transition hover:border-honey hover:text-honey">
                <InstagramIcon size={19} />
              </a>
              <a href={STORE.facebook.url} target="_blank" rel="noopener noreferrer" aria-label={`Facebook ${STORE.facebook.name}`} className="grid size-11 place-items-center rounded-full border border-cream/15 text-cream transition hover:border-honey hover:text-honey">
                <FacebookIcon size={19} />
              </a>
              <a href={waLink(GREETING)} target="_blank" rel="noopener noreferrer" aria-label="WhatsApp" className="grid size-11 place-items-center rounded-full border border-cream/15 text-cream transition hover:border-honey hover:text-honey">
                <WhatsAppIcon size={19} />
              </a>
            </div>
          </div>

          <nav aria-label="Rodapé">
            <p className="text-[12px] font-semibold uppercase tracking-[0.2em] text-honey">Navegue</p>
            <ul className="mt-4 grid gap-2.5 text-[0.95rem]">
              {NAV_LINKS.map((l) => (
                <li key={l.href}>
                  <a href={l.href} className="transition hover:text-cream">
                    {l.label}
                  </a>
                </li>
              ))}
              <li>
                <a href="#avaliacoes" className="transition hover:text-cream">
                  Avaliações
                </a>
              </li>
            </ul>
          </nav>

          <div>
            <p className="text-[12px] font-semibold uppercase tracking-[0.2em] text-honey">Fale com a gente</p>
            <ul className="mt-4 grid gap-3 text-[0.95rem]">
              <li>
                <a href={waLink(GREETING)} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2.5 transition hover:text-cream">
                  <WhatsAppIcon size={17} className="text-honey" />
                  {STORE.phoneDisplay}
                </a>
              </li>
              <li>
                <a href={STORE.phoneHref} className="flex items-center gap-2.5 transition hover:text-cream">
                  <Phone className="size-[17px] text-honey" />
                  Ligar para a loja
                </a>
              </li>
              <li>
                <a href={STORE.catalogUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2.5 transition hover:text-cream">
                  <BookOpen className="size-[17px] text-honey" />
                  Catálogo no WhatsApp
                </a>
              </li>
              <li>
                <a href={STORE.instagram.url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2.5 transition hover:text-cream">
                  <InstagramIcon size={17} className="text-honey" />
                  {STORE.instagram.handle}
                </a>
              </li>
            </ul>
          </div>

          <div>
            <p className="text-[12px] font-semibold uppercase tracking-[0.2em] text-honey">Onde estamos</p>
            <ul className="mt-4 grid gap-3 text-[0.95rem]">
              <li>
                <a href={STORE.directionsUrl} target="_blank" rel="noopener noreferrer" className="flex items-start gap-2.5 transition hover:text-cream">
                  <MapPin className="mt-0.5 size-[17px] shrink-0 text-honey" />
                  <span>
                    {STORE.address.street} – {STORE.address.district}
                    <br />
                    {STORE.address.city} – {STORE.address.state}, {STORE.address.zip}
                  </span>
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Clock3 className="size-[17px] text-honey" />
                {STORE.hours}
              </li>
              <li className="text-[13px] text-cream/60">Entregas em {STORE.regions.join(' e ')}.</li>
            </ul>
          </div>
        </div>

        <div className="mt-14 flex flex-col gap-3 border-t border-cream/10 pt-6 text-[12.5px] text-cream/55 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {YEAR} {STORE.fullName} · Goiânia – GO
          </p>
          <a href="#/painel" className="inline-flex items-center gap-1.5 self-start transition hover:text-cream sm:self-auto">
            <Lock className="size-3.5" />
            Área da loja
          </a>
        </div>
      </div>
    </footer>
  )
}
