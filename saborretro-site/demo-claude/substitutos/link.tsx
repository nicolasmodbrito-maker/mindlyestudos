/** Substitui next/link na versão de uma página só: links internos viram âncoras (#painel, #pedido-…). */
import { paraAncora } from "../rotas";

type Props = Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, "href"> & {
  href: string | { pathname?: string; hash?: string };
  prefetch?: boolean | null;
  replace?: boolean;
  scroll?: boolean;
  ref?: React.Ref<HTMLAnchorElement>;
};

// Opções que só o Next.js entende ficam de fora do <a>.
// eslint-disable-next-line @typescript-eslint/no-unused-vars
export default function Link({ href, prefetch: _prefetch, replace: _replace, scroll: _scroll, target, rel, ref, ...props }: Props) {
  const destino = typeof href === "string" ? href : `${href.pathname ?? "/"}${href.hash ? `#${href.hash.replace(/^#/, "")}` : ""}`;
  if (!destino.startsWith("/") && !destino.startsWith("#")) return <a ref={ref} href={destino} target={target} rel={rel} {...props} />;
  // telas internas abrem aqui mesmo, sem nova aba
  return <a ref={ref} href={destino.startsWith("#") ? destino : paraAncora(destino)} {...props} />;
}
