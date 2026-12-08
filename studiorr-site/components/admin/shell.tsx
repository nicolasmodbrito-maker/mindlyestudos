"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  CalendarDays,
  ExternalLink,
  LayoutDashboard,
  ListChecks,
  LogOut,
  Plus,
  Scissors,
  Settings,
  Users,
} from "lucide-react";
import { Logo, Monogram } from "@/components/site/logo";
import { cn } from "@/lib/utils";
import { logoutAction } from "@/app/admin/actions";
import { BookingEditorProvider, useBookingEditor, type ServiceLite } from "./booking-editor";
import { ServiceWorkerRegistrar } from "./push";

const NAV = [
  { href: "/admin", label: "Painel", icon: LayoutDashboard, exact: true },
  { href: "/admin/agenda", label: "Agenda", icon: CalendarDays },
  { href: "/admin/agendamentos", label: "Agendamentos", icon: ListChecks },
  { href: "/admin/clientes", label: "Clientes", icon: Users },
  { href: "/admin/servicos", label: "Serviços", icon: Scissors },
  { href: "/admin/configuracoes", label: "Ajustes", icon: Settings },
];

function useActive() {
  const pathname = usePathname();
  return (href: string, exact?: boolean) => (exact ? pathname === href : pathname === href || pathname.startsWith(href + "/"));
}

function NewBookingFab() {
  const { open } = useBookingEditor();
  return (
    <button
      type="button"
      onClick={() => open()}
      className="fixed right-4 bottom-[calc(5.5rem+env(safe-area-inset-bottom))] z-40 grid size-14 cursor-pointer place-items-center rounded-full bg-gold text-white shadow-[0_18px_40px_-12px_rgba(176,138,85,.9)] transition-transform active:scale-95 lg:hidden"
      aria-label="Novo agendamento"
    >
      <Plus className="size-6" />
    </button>
  );
}

function SidebarNew() {
  const { open } = useBookingEditor();
  return (
    <button
      type="button"
      onClick={() => open()}
      className="mt-6 flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-gold text-sm font-semibold text-white transition-colors hover:bg-[#9c7846]"
    >
      <Plus className="size-4" /> Novo agendamento
    </button>
  );
}

export function AdminShell({
  children,
  services,
  pendingCount,
}: {
  children: React.ReactNode;
  services: ServiceLite[];
  pendingCount: number;
}) {
  const isActive = useActive();
  return (
    <BookingEditorProvider services={services}>
      <ServiceWorkerRegistrar />
      <div className="min-h-dvh overflow-x-clip bg-[#f6f1ec] text-espresso">
        {/* Sidebar desktop */}
        <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col bg-espresso px-5 py-7 text-ivory lg:flex">
          <Link href="/admin" className="px-2">
            <Logo tone="light" />
          </Link>
          <SidebarNew />
          <nav className="mt-8 flex flex-col gap-1" aria-label="Painel">
            {NAV.map((n) => {
              const active = isActive(n.href, n.exact);
              return (
                <Link
                  key={n.href}
                  href={n.href}
                  className={cn(
                    "group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-colors",
                    active ? "bg-ivory/10 text-ivory" : "text-ivory/60 hover:bg-ivory/5 hover:text-ivory",
                  )}
                >
                  <n.icon className={cn("size-4.5", active ? "text-gold-light" : "")} strokeWidth={1.7} />
                  {n.label === "Ajustes" ? "Configurações" : n.label}
                  {n.href === "/admin/agendamentos" && pendingCount > 0 && (
                    <span className="ml-auto rounded-full bg-amber-500 px-2 py-0.5 text-[0.65rem] font-bold text-white">{pendingCount}</span>
                  )}
                </Link>
              );
            })}
          </nav>
          <div className="mt-auto grid gap-1 border-t border-ivory/10 pt-5 text-sm">
            <a href="/" target="_blank" className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-ivory/60 hover:bg-ivory/5 hover:text-ivory">
              <ExternalLink className="size-4" /> Ver o site
            </a>
            <form action={logoutAction}>
              <button type="submit" className="flex w-full cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 text-ivory/60 hover:bg-ivory/5 hover:text-ivory">
                <LogOut className="size-4" /> Sair
              </button>
            </form>
          </div>
        </aside>

        {/* Topo mobile */}
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-espresso/8 bg-[#f6f1ec]/85 px-4 pt-[env(safe-area-inset-top)] backdrop-blur-xl lg:hidden">
          <Link href="/admin" className="flex h-14 items-center gap-2">
            <Monogram className="size-8 text-espresso" />
            <span className="font-serif text-xl">Studio RR</span>
          </Link>
          <div className="flex items-center gap-1">
            <Link
              href="/admin/configuracoes"
              aria-label="Configurações"
              className={cn("grid size-10 place-items-center rounded-full", isActive("/admin/configuracoes") ? "bg-espresso text-ivory" : "text-cocoa")}
            >
              <Settings className="size-5" />
            </Link>
          </div>
        </header>

        <main className="pb-[calc(6rem+env(safe-area-inset-bottom))] lg:pb-10 lg:pl-64">
          <div className="mx-auto max-w-7xl px-4 py-5 sm:px-6 lg:px-10 lg:py-9">{children}</div>
        </main>

        {/* Navegação inferior mobile */}
        <nav
          className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t border-espresso/10 bg-ivory/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl lg:hidden"
          aria-label="Painel"
        >
          {NAV.slice(0, 5).map((n) => {
            const active = isActive(n.href, n.exact);
            return (
              <Link
                key={n.href}
                href={n.href}
                className={cn("relative flex flex-col items-center gap-1 pt-2.5 pb-2 text-[0.66rem] font-medium", active ? "text-espresso" : "text-taupe")}
              >
                <span className={cn("grid h-7 w-12 place-items-center rounded-full transition-colors", active && "bg-espresso text-gold-light")}>
                  <n.icon className="size-[1.15rem]" strokeWidth={1.8} />
                </span>
                {n.label}
                {n.href === "/admin/agendamentos" && pendingCount > 0 && (
                  <span className="absolute top-1.5 left-1/2 ml-3 min-w-4 rounded-full bg-amber-500 px-1 text-center text-[0.6rem] leading-4 font-bold text-white">
                    {pendingCount}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>
        <NewBookingFab />
      </div>
    </BookingEditorProvider>
  );
}

export function PageHeader({
  title,
  subtitle,
  actions,
}: {
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  actions?: React.ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between lg:mb-8">
      <div>
        <h1 className="font-serif text-[2.1rem] leading-none font-normal sm:text-5xl">{title}</h1>
        {subtitle && <p className="mt-2 text-sm text-taupe first-letter:uppercase">{subtitle}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

export function NewBookingButton({ date, time, label = "Novo agendamento" }: { date?: string; time?: string; label?: string }) {
  const { open } = useBookingEditor();
  return (
    <button
      type="button"
      onClick={() => open(undefined, { date, time })}
      className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-full bg-espresso px-5 text-sm font-semibold text-ivory transition-colors hover:bg-cocoa"
    >
      <Plus className="size-4" /> {label}
    </button>
  );
}
