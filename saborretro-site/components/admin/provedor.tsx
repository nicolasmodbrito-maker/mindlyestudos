"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { criarLojaServidor, lojaLocal, type Estado, type Loja, type ModoDados } from "@/lib/cliente/loja";

interface Aviso {
  id: number;
  texto: string;
  tipo: "ok" | "erro" | "info";
}

interface Contexto {
  modo: ModoDados;
  loja: Loja;
  estado: Estado | null;
  claude: boolean;
  avisar: (texto: string, tipo?: Aviso["tipo"]) => void;
}

const Ctx = createContext<Contexto | null>(null);

export function usePainel() {
  const c = useContext(Ctx);
  if (!c) throw new Error("usePainel fora do ProvedorPainel");
  return c;
}

export function ProvedorPainel({ modo, inicial, claude, children }: { modo: ModoDados; inicial: Estado | null; claude: boolean; children: React.ReactNode }) {
  const [loja] = useState<Loja>(() => (modo === "demo" ? lojaLocal : criarLojaServidor(inicial)));
  // O painel só desenha os dados no navegador: datas e horas saem no fuso de quem está olhando.
  const estado = useSyncExternalStore(loja.inscrever, loja.estado, () => null);
  const [avisos, setAvisos] = useState<Aviso[]>([]);

  const avisar = useCallback((texto: string, tipo: Aviso["tipo"] = "ok") => {
    const id = Date.now() + Math.random();
    setAvisos((a) => [...a.slice(-2), { id, texto, tipo }]);
    setTimeout(() => setAvisos((a) => a.filter((x) => x.id !== id)), 4200);
  }, []);

  // Com banco: busca de novo ao voltar para a aba e a cada minuto (pedidos novos do site).
  useEffect(() => {
    if (modo === "demo") return;
    const atualizar = () => {
      if (document.visibilityState === "visible") loja.recarregar().catch(() => {});
    };
    if (!loja.estado()) atualizar();
    const t = setInterval(atualizar, 60_000);
    document.addEventListener("visibilitychange", atualizar);
    return () => {
      clearInterval(t);
      document.removeEventListener("visibilitychange", atualizar);
    };
  }, [loja, modo]);

  const valor = useMemo(() => ({ modo, loja, estado, claude, avisar }), [modo, loja, estado, claude, avisar]);

  return (
    <Ctx.Provider value={valor}>
      {children}
      <div className="pointer-events-none fixed inset-x-0 top-[76px] z-[60] flex flex-col items-center gap-2 px-4" aria-live="polite">
        {avisos.map((a) => (
          <div
            key={a.id}
            className={
              "pointer-events-auto max-w-md rounded-2xl px-4 py-3 text-sm font-medium shadow-2xl ring-1 " +
              (a.tipo === "erro"
                ? "bg-[#7a1730] text-white ring-black/10"
                : a.tipo === "info"
                  ? "bg-white text-cacau ring-black/5"
                  : "bg-cacau text-creme ring-black/10")
            }
            style={{ animation: "aviso-entra .45s var(--ease-saida) both" }}
          >
            {a.texto}
          </div>
        ))}
      </div>
    </Ctx.Provider>
  );
}
