import Image from "next/image";
import {
  ArrowUpRight,
  Bath,
  CalendarCheck,
  CalendarHeart,
  Clock,
  CreditCard,
  Gem,
  HandHeart,
  MapPin,
  Nfc,
  Sparkles,
  Star,
} from "lucide-react";
import { ParallaxComponent } from "@/components/ui/parallax-scrolling";
import { Button } from "@/components/ui/button";
import { BookButton } from "./booking";
import { InstagramIcon, WhatsAppIcon, GoogleIcon } from "./icons";
import { Logo, Monogram } from "./logo";
import { OpeningHours } from "./opening-hours";
import { BUSINESS, DEFAULT_WHATSAPP_MESSAGE, whatsappLink } from "@/lib/business";

/* ───────────────────────────────────────────── Faixa de serviços em loop */
const MARQUEE = [
  "Alongamento em gel",
  "Brow lamination",
  "Spa dos pés",
  "Nail art",
  "Limpeza de pele",
  "Velaterapia com cupuaçu",
  "Esmaltação em gel",
  "Design de sobrancelhas",
  "Reflexologia podal",
  "Maquiagem",
];

export function Marquee() {
  const row = [...MARQUEE, ...MARQUEE];
  return (
    <div className="relative overflow-hidden border-y border-espresso/10 bg-ivory py-5" aria-hidden>
      <div className="flex w-max animate-marquee items-center gap-10 hover:[animation-play-state:paused]">
        {row.map((t, i) => (
          <span key={i} className="flex items-center gap-10 font-serif text-2xl whitespace-nowrap text-cocoa italic sm:text-3xl">
            {t}
            <Sparkles className="size-4 text-gold not-italic" />
          </span>
        ))}
      </div>
    </div>
  );
}

/* ───────────────────────────────────────────── Sobre (parallax) */
export function About() {
  const stats = [
    { value: 30, suffix: "+", label: "anos de experiência da Renata" },
    { value: 5, decimals: 1, suffix: "", label: "nota no Google", star: true },
    { value: 20, suffix: "+", label: "serviços de beleza e bem-estar" },
    { value: BUSINESS.since, suffix: "", label: "ano de fundação do studio", raw: true },
  ];
  return (
    <ParallaxComponent
      id="sobre"
      eyebrow="Desde 2017 · Setor Pedro Ludovico"
      title={
        <>
          Studio <em className="font-normal">RR</em>
        </>
      }
    >
      <div className="relative mx-auto max-w-[90rem] px-5 pt-10 pb-28 text-ivory sm:pb-36 lg:px-10">
        <div className="grid gap-14 lg:grid-cols-[0.85fr_1.15fr] lg:gap-20">
          <div className="relative order-2 lg:order-1">
            <div data-reveal="arch" className="arch relative mx-auto aspect-[3/4] w-full max-w-md overflow-hidden">
              <Image
                src="/images/nails-nude.webp"
                alt="Unhas nude impecáveis feitas pela Renata"
                fill
                sizes="(min-width:1024px) 35vw, 90vw"
                className="object-cover"
              />
            </div>
            <div
              data-reveal="up"
              data-delay="0.3"
              className="absolute -bottom-8 left-2 max-w-[15rem] rounded-2xl bg-ivory p-5 text-espresso shadow-[0_30px_60px_-30px_rgba(0,0,0,.7)] sm:left-0 lg:-left-6"
            >
              <p className="font-serif text-lg leading-snug italic">
                &ldquo;Cutilagem impecável e atenção a cada detalhe.&rdquo;
              </p>
              <p className="mt-2 text-[0.68rem] font-semibold tracking-[0.2em] text-taupe uppercase">Cliente do studio</p>
            </div>
          </div>
          <div className="order-1 flex flex-col lg:order-2">
            <Monogram className="size-16 text-gold-light" />
            <p data-split className="mt-8 font-serif text-[2rem] leading-[1.15] font-light sm:text-5xl lg:text-[3.4rem]">
              Há mais de <em className="text-gradient-gold">30 anos</em> a Renata Ramos transforma cuidado em arte. Aqui,
              cada atendimento é feito com calma, técnica e atenção às suas preferências.
            </p>
            <p data-reveal className="mt-8 max-w-xl text-ivory/70">
              Proprietária, manicure e designer de sobrancelhas, a Renata lidera uma equipe que tem &ldquo;mãozinhas de fada&rdquo; —
              como a Duda, querida pelas clientes pela massagem com óleo de cupuaçu. O resultado é um studio acolhedor, onde
              você é atendida com hora marcada e sai renovada.
            </p>
            <dl data-stagger="0.1" className="mt-14 grid grid-cols-2 gap-x-6 gap-y-10 border-t border-ivory/15 pt-10 sm:grid-cols-4">
              {stats.map((s) => (
                <div key={s.label}>
                  <dt className="sr-only">{s.label}</dt>
                  <dd className="flex items-baseline gap-1 font-serif text-5xl font-light text-gold-light sm:text-6xl">
                    {s.raw ? (
                      <span>{s.value}</span>
                    ) : (
                      <span data-count={s.value} data-decimals={s.decimals ?? 0}>
                        {s.decimals ? s.value.toFixed(s.decimals).replace(".", ",") : s.value}
                      </span>
                    )}
                    {s.suffix}
                    {s.star && <Star className="ml-1 size-5 fill-current" />}
                  </dd>
                  <p className="mt-2 text-sm text-ivory/60">{s.label}</p>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </div>
    </ParallaxComponent>
  );
}

/* ───────────────────────────────────────────── Depoimento */
export function Testimonial() {
  return (
    <section id="avaliacoes" className="grain relative overflow-hidden bg-blush py-28 sm:py-36">
      <span
        aria-hidden
        className="pointer-events-none absolute -top-16 left-1/2 -translate-x-1/2 font-serif text-[28rem] leading-none text-white/35 select-none"
      >
        &ldquo;
      </span>
      <div className="relative mx-auto max-w-5xl px-5 text-center">
        <div data-reveal className="flex flex-col items-center gap-3">
          <div className="flex gap-1 text-gold">
            {Array.from({ length: 5 }).map((_, i) => (
              <Star key={i} className="size-5 fill-current" />
            ))}
          </div>
          <p className="text-[0.7rem] font-semibold tracking-[0.3em] text-rose-deep uppercase">
            {BUSINESS.google.rating.toFixed(1).replace(".", ",")} no Google · {BUSINESS.google.reviews} avaliações
          </p>
        </div>
        <blockquote>
          <p data-split className="mt-10 font-serif text-[1.85rem] leading-[1.25] font-light text-espresso sm:text-[2.6rem] lg:text-5xl">
            A minha experiência é sempre de <em>excelência</em>. Manicures rápidas, com cutilagem impecável. A Renata […] sempre
            muito atenta às demandas e preferências das clientes. E a Duda […] tem também <em>mãozinhas de fada</em> para uma
            massagem deliciosa usando o óleo de cupuaçu. Nota 10 pra tudo 💕
          </p>
          <footer data-reveal className="mt-10 flex flex-col items-center gap-1">
            <cite className="font-serif text-2xl not-italic">Debora Gomes</cite>
            <span className="flex items-center gap-2 text-sm text-taupe">
              <GoogleIcon className="size-4" /> Avaliação no Google · setembro de 2025
            </span>
          </footer>
        </blockquote>
        <div data-reveal className="mt-12 flex flex-wrap justify-center gap-3">
          <Button asChild variant="outline" className="border-espresso/25">
            <a href={BUSINESS.mapsUrl} target="_blank" rel="noopener">
              Ver avaliações no Google <ArrowUpRight />
            </a>
          </Button>
          <BookButton>
            <CalendarHeart /> Quero viver essa experiência
          </BookButton>
        </div>
      </div>
    </section>
  );
}

/* ───────────────────────────────────────────── Como funciona + diferenciais */
export function Experience() {
  const steps = [
    {
      n: "01",
      icon: Gem,
      title: "Escolha seu momento",
      text: "Unhas, sobrancelhas, pele ou bem-estar. Na dúvida, chame no WhatsApp que a Renata te orienta.",
    },
    {
      n: "02",
      icon: CalendarCheck,
      title: "Agende em segundos",
      text: "Veja os horários livres e reserve online, ou marque direto pelo WhatsApp. Atendimento só com hora marcada.",
    },
    {
      n: "03",
      icon: HandHeart,
      title: "Relaxe e saia renovada",
      text: "Sem espera, com produtos de qualidade, ambiente acolhedor e todo o cuidado que você merece.",
    },
  ];
  const perks = [
    { icon: Clock, label: "Somente com hora marcada" },
    { icon: CreditCard, label: "Crédito e débito" },
    { icon: Nfc, label: "Pagamento por aproximação" },
    { icon: Bath, label: "Banheiro no local" },
  ];
  return (
    <section className="relative bg-ivory py-24 sm:py-32">
      <div className="mx-auto max-w-[90rem] px-5 lg:px-10">
        <div className="flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-end">
          <div>
            <p data-reveal className="ornament text-[0.7rem] font-semibold tracking-[0.3em] text-gold uppercase">
              Como funciona
            </p>
            <h2 data-split className="mt-5 max-w-3xl font-serif text-5xl leading-[0.95] font-light sm:text-7xl">
              Simples para você, <em className="text-rose-deep">impecável</em> no resultado
            </h2>
          </div>
          <div data-reveal>
            <BookButton size="lg">
              <CalendarHeart /> Ver horários livres
            </BookButton>
          </div>
        </div>
        <ol data-stagger="0.12" className="mt-16 grid gap-5 md:grid-cols-3">
          {steps.map((s) => (
            <li
              key={s.n}
              className="group relative overflow-hidden rounded-[1.75rem] border border-espresso/10 bg-porcelain p-8 transition-[transform,box-shadow] duration-700 ease-[var(--ease-out-expo)] hover:-translate-y-2 hover:shadow-[0_40px_80px_-50px_rgba(36,25,21,.6)] sm:p-10"
            >
              <span className="absolute -top-6 -right-2 font-serif text-[9rem] leading-none text-cream transition-colors duration-700 group-hover:text-blush">
                {s.n}
              </span>
              <div className="relative">
                <span className="grid size-14 place-items-center rounded-full bg-espresso text-gold-light transition-transform duration-700 ease-[var(--ease-out-expo)] group-hover:rotate-[-8deg] group-hover:scale-110">
                  <s.icon className="size-6" strokeWidth={1.4} />
                </span>
                <h3 className="mt-10 font-serif text-3xl">{s.title}</h3>
                <p className="mt-3 text-taupe">{s.text}</p>
              </div>
            </li>
          ))}
        </ol>
        <ul data-stagger="0.06" className="mt-10 flex flex-wrap gap-3">
          {perks.map((p) => (
            <li key={p.label} className="flex items-center gap-2.5 rounded-full border border-espresso/12 bg-porcelain px-4 py-2.5 text-sm text-cocoa">
              <p.icon className="size-4 text-gold" strokeWidth={1.6} /> {p.label}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* ───────────────────────────────────────────── Visite / contato */
export function Visit() {
  return (
    <section id="visite" className="relative bg-cream py-24 sm:py-32">
      <div className="mx-auto grid max-w-[90rem] gap-12 px-5 lg:grid-cols-[1fr_1.15fr] lg:gap-16 lg:px-10">
        <div className="flex flex-col">
          <p data-reveal className="ornament text-[0.7rem] font-semibold tracking-[0.3em] text-gold uppercase">
            Visite o studio
          </p>
          <h2 data-split className="mt-5 font-serif text-5xl leading-[0.95] font-light sm:text-7xl">
            Te esperamos no <em className="text-rose-deep">studio</em>
          </h2>
          <div data-stagger="0.08" className="mt-12 grid gap-8 sm:grid-cols-2">
            <div>
              <p className="flex items-center gap-2 text-[0.7rem] font-semibold tracking-[0.22em] text-taupe uppercase">
                <MapPin className="size-3.5 text-gold" /> Endereço
              </p>
              <a href={BUSINESS.mapsUrl} target="_blank" rel="noopener" className="mt-3 block text-lg leading-snug hover:underline">
                {BUSINESS.address.street}
                <br />
                {BUSINESS.address.district}
                <br />
                {BUSINESS.address.city} – {BUSINESS.address.state}, {BUSINESS.address.zip}
              </a>
            </div>
            <div>
              <p className="flex items-center gap-2 text-[0.7rem] font-semibold tracking-[0.22em] text-taupe uppercase">
                <Clock className="size-3.5 text-gold" /> Horários
              </p>
              <OpeningHours className="mt-3" />
            </div>
            <div>
              <p className="flex items-center gap-2 text-[0.7rem] font-semibold tracking-[0.22em] text-taupe uppercase">
                <WhatsAppIcon className="size-3.5 text-gold" /> WhatsApp
              </p>
              <a href={whatsappLink(DEFAULT_WHATSAPP_MESSAGE)} target="_blank" rel="noopener" className="mt-3 block text-lg hover:underline">
                {BUSINESS.phoneDisplay}
              </a>
            </div>
            <div>
              <p className="flex items-center gap-2 text-[0.7rem] font-semibold tracking-[0.22em] text-taupe uppercase">
                <InstagramIcon className="size-3.5 text-gold" /> Instagram
              </p>
              <a href={BUSINESS.instagramUrl} target="_blank" rel="noopener" className="mt-3 block text-lg hover:underline">
                @{BUSINESS.instagram}
              </a>
            </div>
          </div>
          <div data-reveal className="mt-12 flex flex-wrap gap-3">
            <BookButton size="lg">
              <CalendarHeart /> Agendar online
            </BookButton>
            <Button asChild variant="whatsapp" size="lg">
              <a href={whatsappLink(DEFAULT_WHATSAPP_MESSAGE)} target="_blank" rel="noopener">
                <WhatsAppIcon /> Chamar no WhatsApp
              </a>
            </Button>
          </div>
        </div>
        <div data-reveal="clip" className="relative min-h-[26rem] overflow-hidden rounded-[2rem] border border-espresso/10 shadow-[0_40px_90px_-50px_rgba(36,25,21,.6)] lg:min-h-full">
          <iframe
            title="Mapa do Studio RR"
            src={BUSINESS.mapsEmbed}
            className="absolute inset-0 size-full border-0 [filter:grayscale(.35)_sepia(.18)_contrast(1.02)]"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            allowFullScreen
          />
          <a
            href={BUSINESS.mapsUrl}
            target="_blank"
            rel="noopener"
            className="absolute bottom-4 left-4 inline-flex items-center gap-2 rounded-full bg-ivory/95 px-4 py-2.5 text-sm font-semibold shadow-lg backdrop-blur transition-transform hover:-translate-y-0.5"
          >
            <MapPin className="size-4 text-gold" /> Abrir no Google Maps
          </a>
        </div>
      </div>
    </section>
  );
}

/* ───────────────────────────────────────────── Perguntas frequentes */
const FAQ = [
  {
    q: "Preciso agendar antes?",
    a: "Sim. O atendimento é somente com hora marcada, para que você não espere e tenha todo o tempo do mundo. Agende pelo site ou pelo WhatsApp.",
  },
  {
    q: "De quanto em quanto tempo faço a manutenção do alongamento?",
    a: "A recomendação é a cada 15 a 20 dias, para manter o alongamento bonito, resistente e saudável.",
  },
  {
    q: "Quais formas de pagamento vocês aceitam?",
    a: "Cartão de crédito, cartão de débito e pagamento por aproximação (NFC).",
  },
  {
    q: "Agendei pelo site. E agora?",
    a: "Seu horário fica reservado na hora e a Renata confirma com você pelo WhatsApp. Se precisar remarcar ou cancelar, é só chamar por lá.",
  },
  {
    q: "Onde fica o studio?",
    a: `${BUSINESS.address.full}. O studio tem banheiro no local e atende somente com hora marcada.`,
  },
];

export function Faq() {
  return (
    <section className="relative bg-ivory py-24 sm:py-32">
      <div className="mx-auto grid max-w-[90rem] gap-12 px-5 lg:grid-cols-[0.8fr_1.2fr] lg:px-10">
        <div>
          <p data-reveal className="ornament text-[0.7rem] font-semibold tracking-[0.3em] text-gold uppercase">
            Dúvidas
          </p>
          <h2 data-split className="mt-5 font-serif text-5xl leading-[0.95] font-light sm:text-6xl">
            Perguntas <em className="text-rose-deep">frequentes</em>
          </h2>
          <p data-reveal className="mt-6 max-w-sm text-taupe">
            Não achou o que procurava? A Renata responde rapidinho no WhatsApp.
          </p>
        </div>
        <div data-stagger="0.07" className="divide-y divide-espresso/10 border-y border-espresso/10">
          {FAQ.map((f) => (
            <details key={f.q} className="group py-2 [&_summary::-webkit-details-marker]:hidden">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-5 font-serif text-2xl leading-snug sm:text-[1.7rem]">
                {f.q}
                <span className="relative grid size-10 shrink-0 place-items-center rounded-full border border-espresso/15 transition-[transform,background-color] duration-500 group-open:rotate-45 group-open:bg-espresso group-open:text-ivory">
                  <span className="absolute h-px w-3.5 bg-current" />
                  <span className="absolute h-3.5 w-px bg-current" />
                </span>
              </summary>
              <p className="max-w-2xl pb-6 text-taupe">{f.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ───────────────────────────────────────────── CTA final */
export function FinalCta() {
  return (
    <section className="relative overflow-hidden bg-espresso py-28 text-ivory sm:py-40">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_70%_at_50%_120%,rgba(176,138,85,.35),transparent_70%)]" />
      <div data-speed="0.8" className="pointer-events-none absolute -top-24 -right-24 hidden size-[34rem] rounded-full border border-gold/20 lg:block" />
      <div data-speed="1.15" className="pointer-events-none absolute -bottom-32 -left-20 hidden size-[26rem] rounded-full border border-gold/15 lg:block" />
      <div className="relative mx-auto flex max-w-4xl flex-col items-center px-5 text-center">
        <Monogram className="size-20 text-gold-light" />
        <h2 data-split className="mt-8 font-serif text-[3.2rem] leading-[0.95] font-light sm:text-8xl">
          Seu momento <em className="text-gradient-gold">começa aqui</em>
        </h2>
        <p data-reveal className="mt-7 max-w-xl text-lg text-ivory/70">
          Escolha o serviço, veja os horários livres e garanta o seu. Leva menos de um minuto.
        </p>
        <div data-reveal className="mt-10 flex flex-wrap justify-center gap-3">
          <BookButton variant="gold" size="lg">
            <CalendarHeart /> Agendar meu horário
          </BookButton>
          <Button asChild size="lg" variant="outline" className="border-ivory/30 text-ivory hover:bg-ivory/10">
            <a href={whatsappLink(DEFAULT_WHATSAPP_MESSAGE)} target="_blank" rel="noopener">
              <WhatsAppIcon /> {BUSINESS.phoneDisplay}
            </a>
          </Button>
        </div>
      </div>
    </section>
  );
}

/* ───────────────────────────────────────────── Rodapé */
export function Footer() {
  const year = 2026;
  return (
    <footer className="bg-[#1b1310] pt-20 pb-28 text-ivory/70 sm:pb-12">
      <div className="mx-auto max-w-[90rem] px-5 lg:px-10">
        <div className="grid gap-12 border-b border-ivory/10 pb-14 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div>
            <Logo tone="light" />
            <p className="mt-6 max-w-xs text-sm leading-relaxed">
              Unhas, sobrancelhas, estética e bem-estar com mais de 30 anos de experiência, no coração do Setor Pedro Ludovico.
            </p>
          </div>
          <div>
            <p className="text-[0.68rem] font-semibold tracking-[0.25em] text-ivory uppercase">Navegue</p>
            <ul className="mt-5 grid gap-2.5 text-sm">
              {[
                ["#servicos", "Serviços"],
                ["#atelie", "Ateliê de unhas"],
                ["#galeria", "Galeria"],
                ["#sobre", "Sobre a Renata"],
                ["#avaliacoes", "Avaliações"],
              ].map(([h, l]) => (
                <li key={h}>
                  <a href={h} className="transition-colors hover:text-ivory">
                    {l}
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <p className="text-[0.68rem] font-semibold tracking-[0.25em] text-ivory uppercase">Contato</p>
            <ul className="mt-5 grid gap-2.5 text-sm">
              <li>
                <a href={whatsappLink(DEFAULT_WHATSAPP_MESSAGE)} target="_blank" rel="noopener" className="hover:text-ivory">
                  WhatsApp {BUSINESS.phoneDisplay}
                </a>
              </li>
              <li>
                <a href={BUSINESS.instagramUrl} target="_blank" rel="noopener" className="hover:text-ivory">
                  Instagram @{BUSINESS.instagram}
                </a>
              </li>
              <li>
                <a href={BUSINESS.mapsUrl} target="_blank" rel="noopener" className="hover:text-ivory">
                  {BUSINESS.address.street}, {BUSINESS.address.district}
                </a>
              </li>
            </ul>
          </div>
          <div>
            <p className="text-[0.68rem] font-semibold tracking-[0.25em] text-ivory uppercase">Horários</p>
            <OpeningHours className="mt-5 text-sm" compact />
          </div>
        </div>
        <div className="flex flex-col gap-3 pt-8 text-xs sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {year} {BUSINESS.legalName} · CNPJ {BUSINESS.cnpj}
          </p>
          <a href="/admin" className="text-ivory/40 transition-colors hover:text-ivory/80">
            Área da profissional
          </a>
        </div>
      </div>
    </footer>
  );
}
