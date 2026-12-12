/** Substitui next/navigation na versão de uma página só. */
import { useSyncExternalStore } from "react";
import { ancoraAtual, caminhoDaRota, inscreverAncora, irPara, rotaDaAncora } from "../rotas";

const roteador = {
  push: (destino: string) => irPara(destino),
  replace: (destino: string) => irPara(destino),
  back: () => window.history.back(),
  forward: () => window.history.forward(),
  refresh: () => {},
  prefetch: () => {},
};

export function useRouter() {
  return roteador;
}

export function usePathname() {
  const ancora = useSyncExternalStore(inscreverAncora, ancoraAtual, () => "");
  return caminhoDaRota(rotaDaAncora(ancora));
}

export function useSearchParams() {
  return new URLSearchParams();
}

export function redirect(destino: string): never {
  irPara(destino);
  throw new Error(`redirect: ${destino}`);
}

export function notFound(): never {
  throw new Error("notFound");
}
