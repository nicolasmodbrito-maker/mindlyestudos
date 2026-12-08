"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Clock, Eye, EyeOff, Loader2, Pencil, Plus, Trash } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input, Label, Textarea } from "@/components/ui/input";
import type { Service } from "@/lib/data";
import { fmtDuration, fmtMoney } from "@/lib/time";
import { deleteServiceAction, saveServiceAction } from "@/app/admin/actions";
import { cn } from "@/lib/utils";

type Draft = Partial<Service> & { category: string };

export function ServicesView({ services }: { services: Service[] }) {
  const router = useRouter();
  const [draft, setDraft] = React.useState<Draft | null>(null);
  const [toggling, setToggling] = React.useState<number | null>(null);

  const groups = React.useMemo(() => {
    const m = new Map<string, Service[]>();
    services.forEach((s) => m.set(s.category, [...(m.get(s.category) ?? []), s]));
    return Array.from(m.entries());
  }, [services]);
  const categories = groups.map(([c]) => c);

  const toggle = async (s: Service) => {
    setToggling(s.id);
    await saveServiceAction({ ...s, active: !s.active });
    setToggling(null);
    router.refresh();
  };

  return (
    <>
      <div className="mb-5 flex justify-end">
        <Button onClick={() => setDraft({ category: categories[0] ?? "", duration_min: 60, active: true })}>
          <Plus /> Novo serviço
        </Button>
      </div>
      <div className="grid grid-cols-1 gap-6">
        {groups.map(([cat, list]) => (
          <section key={cat}>
            <div className="mb-2 flex items-center justify-between px-1">
              <h2 className="font-serif text-2xl">{cat}</h2>
              <button
                type="button"
                className="cursor-pointer text-xs font-semibold text-cocoa hover:text-gold"
                onClick={() => setDraft({ category: cat, duration_min: 60, active: true })}
              >
                + adicionar
              </button>
            </div>
            <ul className="divide-y divide-espresso/6 overflow-hidden rounded-3xl border border-espresso/8 bg-[#fffdfb]">
              {list.map((s) => (
                <li key={s.id} className={cn("flex items-center gap-3 px-4 py-3.5 sm:px-5", !s.active && "bg-espresso/[0.02]")}>
                  <button type="button" onClick={() => setDraft(s)} className="min-w-0 flex-1 cursor-pointer text-left">
                    <span className={cn("block truncate font-semibold", !s.active && "text-taupe")}>{s.name}</span>
                    <span className="mt-0.5 flex flex-wrap items-center gap-x-3 text-xs text-taupe">
                      <span className="inline-flex items-center gap-1">
                        <Clock className="size-3" /> {fmtDuration(s.duration_min)}
                      </span>
                      <span>{s.price_cents != null ? fmtMoney(s.price_cents) : "Valor sob consulta"}</span>
                      {!s.active && <span className="font-semibold text-rose-700">oculto no site</span>}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => toggle(s)}
                    className={cn(
                      "inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full px-3 text-xs font-semibold transition-colors",
                      s.active ? "bg-emerald-50 text-emerald-800 hover:bg-emerald-100" : "bg-stone-100 text-stone-600 hover:bg-stone-200",
                    )}
                    aria-label={s.active ? "Ocultar do site" : "Mostrar no site"}
                  >
                    {toggling === s.id ? <Loader2 className="size-3.5 animate-spin" /> : s.active ? <Eye className="size-3.5" /> : <EyeOff className="size-3.5" />}
                    <span className="hidden sm:inline">{s.active ? "No site" : "Oculto"}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setDraft(s)}
                    className="grid size-8 cursor-pointer place-items-center rounded-full text-cocoa hover:bg-cream"
                    aria-label="Editar"
                  >
                    <Pencil className="size-3.5" />
                  </button>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
      <Dialog open={!!draft} onOpenChange={(o) => !o && setDraft(null)}>
        <DialogContent className="p-0">
          {draft && <ServiceForm key={draft.id ?? "new"} draft={draft} categories={categories} onDone={() => setDraft(null)} />}
        </DialogContent>
      </Dialog>
    </>
  );
}

function ServiceForm({ draft, categories, onDone }: { draft: Draft; categories: string[]; onDone: () => void }) {
  const router = useRouter();
  const [category, setCategory] = React.useState(draft.category);
  const [name, setName] = React.useState(draft.name ?? "");
  const [description, setDescription] = React.useState(draft.description ?? "");
  const [duration, setDuration] = React.useState(draft.duration_min ?? 60);
  const [price, setPrice] = React.useState(draft.price_cents != null ? (draft.price_cents / 100).toFixed(2).replace(".", ",") : "");
  const [active, setActive] = React.useState(draft.active ?? true);
  const [busy, setBusy] = React.useState<"save" | "delete" | null>(null);
  const [error, setError] = React.useState<string | null>(null);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy("save");
    setError(null);
    const cents = price.trim() ? Math.round(Number(price.replace(/\./g, "").replace(",", ".")) * 100) : null;
    const r = await saveServiceAction({
      id: draft.id,
      category,
      name,
      description,
      duration_min: duration,
      price_cents: cents != null && Number.isFinite(cents) ? cents : null,
      active,
    });
    setBusy(null);
    if (!r.ok) return setError(r.error);
    router.refresh();
    onDone();
  };

  const remove = async () => {
    if (!draft.id || !confirm(`Excluir “${draft.name}”? Os agendamentos antigos continuam no histórico.`)) return;
    setBusy("delete");
    await deleteServiceAction(draft.id);
    router.refresh();
    onDone();
  };

  return (
    <form onSubmit={save} className="flex min-h-0 flex-col">
      <div className="px-6 pt-6 pr-16 pb-2">
        <DialogTitle className="font-serif text-3xl">{draft.id ? "Editar serviço" : "Novo serviço"}</DialogTitle>
        <DialogDescription className="mt-1 text-sm text-taupe">Aparece na lista do agendamento online quando estiver “no site”.</DialogDescription>
      </div>
      <div className="scroll-thin grid min-h-0 gap-4 overflow-y-auto px-6 py-4" data-lenis-prevent>
        <div className="grid gap-1.5">
          <Label htmlFor="s-cat">Categoria</Label>
          <Input id="s-cat" list="s-cats" value={category} onChange={(e) => setCategory(e.target.value)} required />
          <datalist id="s-cats">
            {categories.map((c) => (
              <option key={c} value={c} />
            ))}
          </datalist>
        </div>
        <div className="grid gap-1.5">
          <Label htmlFor="s-name">Nome</Label>
          <Input id="s-name" value={name} onChange={(e) => setName(e.target.value)} required />
        </div>
        <div className="grid gap-1.5">
          <Label htmlFor="s-desc">Descrição (opcional)</Label>
          <Textarea id="s-desc" rows={2} value={description} onChange={(e) => setDescription(e.target.value)} />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div className="grid gap-1.5">
            <Label htmlFor="s-dur">Duração (min)</Label>
            <Input id="s-dur" type="number" min={5} step={5} value={duration} onChange={(e) => setDuration(Number(e.target.value) || 0)} required />
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="s-price">Valor (R$)</Label>
            <Input id="s-price" inputMode="decimal" value={price} onChange={(e) => setPrice(e.target.value)} placeholder="sob consulta" />
          </div>
        </div>
        <label className="flex cursor-pointer items-center gap-3 rounded-2xl border border-border bg-porcelain px-4 py-3 text-sm">
          <input type="checkbox" checked={active} onChange={(e) => setActive(e.target.checked)} className="size-4 accent-[#b08a55]" />
          Mostrar no agendamento online
        </label>
        {error && <p className="rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-800">{error}</p>}
      </div>
      <div className="flex items-center gap-2 border-t border-border px-6 py-4">
        {draft.id && (
          <Button type="button" variant="ghost" size="icon" onClick={remove} className="text-rose-700" aria-label="Excluir serviço">
            {busy === "delete" ? <Loader2 className="animate-spin" /> : <Trash />}
          </Button>
        )}
        <Button type="submit" className="ml-auto min-w-32" disabled={!!busy}>
          {busy === "save" && <Loader2 className="animate-spin" />} Salvar
        </Button>
      </div>
    </form>
  );
}
