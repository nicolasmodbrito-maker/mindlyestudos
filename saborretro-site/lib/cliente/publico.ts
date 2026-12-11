"use client";

import { useMemo, useSyncExternalStore } from "react";
import { dadosPublicos, type DadosPublicos } from "../publico";
import { lojaLocal, regrasDaDemonstracao, type ModoDados } from "./loja";

/**
 * Dados públicos (preços "a partir de", pacotes…).
 * Com banco: vêm do servidor. Na demonstração: das regras salvas neste navegador,
 * assim o site reflete na hora o que o "dono" configurou no painel.
 */
export function useDadosPublicos(inicial: DadosPublicos, modo: ModoDados): DadosPublicos {
  const regras = useSyncExternalStore(
    modo === "demo" ? lojaLocal.inscrever : semInscricao,
    () => (modo === "demo" ? regrasDaDemonstracao() : null),
    () => null,
  );
  return useMemo(() => (regras ? dadosPublicos(regras) : inicial), [regras, inicial]);
}

const semInscricao = () => () => {};
