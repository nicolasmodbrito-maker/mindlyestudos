/* eslint-disable @next/next/no-img-element */
/** Substitui next/image na versão de uma página só: <img> comum, com o arquivo ao lado da página. */
type Props = Omit<React.ImgHTMLAttributes<HTMLImageElement>, "src"> & {
  src: string | { src: string };
  fill?: boolean;
  priority?: boolean;
  quality?: number;
  placeholder?: string;
  blurDataURL?: string;
  unoptimized?: boolean;
};

// Opções que só o Next.js entende ficam de fora do <img>.
// eslint-disable-next-line @typescript-eslint/no-unused-vars
export default function Image({ src, fill, priority, quality: _q, placeholder: _p, blurDataURL: _b, unoptimized: _u, alt, style, loading, ...props }: Props) {
  const url = (typeof src === "string" ? src : src.src).replace(/^\//, "");
  const preencher: React.CSSProperties | undefined = fill ? { position: "absolute", inset: 0, width: "100%", height: "100%", color: "transparent" } : undefined;
  return <img src={url} alt={alt ?? ""} loading={loading ?? (priority ? "eager" : "lazy")} decoding="async" style={{ ...preencher, ...style }} {...props} />;
}
