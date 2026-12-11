/**
 * Biblioteca de ingredientes (SVG) do efeito "sabores".
 * Os desenhos originais vieram do arquivo de referência; uva, maracujá, baunilha,
 * fava, granulado e cereja foram criados para o Sabor Retrô.
 */

export function hexRgb(h: string) {
  h = String(h).replace('#', '');
  if (h.length === 3) h = h.split('').map((c) => c + c).join('');
  const n = parseInt(h.slice(0, 6), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
export function mix(a: string, b: string, t: number) {
  const A = hexRgb(a), B = hexRgb(b);
  return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join('');
}
export function rgba(h: string, a: number) {
  const [r, g, b] = hexRgb(h);
  return `rgba(${r},${g},${b},${a})`;
}
export function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export function hashStr(s: string) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

type Parada = [number, string, number?];
const paradas = (stops: Parada[]) =>
  stops.map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}"${a !== undefined ? ` stop-opacity="${a}"` : ''}/>`).join('');
const lin = (id: string, stops: Parada[], x1 = 0, y1 = 0, x2 = 0, y2 = 1) =>
  `<linearGradient id="${id}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${paradas(stops)}</linearGradient>`;
const rad = (id: string, stops: Parada[], cx = 0.5, cy = 0.5, r = 0.5, extra = '') =>
  `<radialGradient id="${id}" cx="${cx}" cy="${cy}" r="${r}" ${extra}>${paradas(stops)}</radialGradient>`;

export const ING: Record<string, (u: string, c?: string) => string> = {
  folha(u: string, c: string = '#4f9b3b') {
    const cl = mix(c, '#ffffff', .4), cd = mix(c, '#000000', .4);
    return `<defs>${lin(u + 'a', [[0, cl], [.5, c], [1, cd]], 0, 0, 1, 1)}</defs>
      <path d="M50 3C77 15 95 47 66 88C59 97 43 98 37 90C7 60 20 21 50 3Z" fill="url(#${u}a)"/>
      <path d="M49 7C46 38 49 64 53 95" fill="none" stroke="${cl}" stroke-width="2.6" stroke-linecap="round" opacity=".85"/>
      <path d="M48 26C41 24 35 20 31 15M48 42C39 40 31 36 25 30M50 58C42 58 34 55 27 50M50 26C56 23 62 20 66 14M51 42C59 40 67 36 72 30M52 58C60 58 67 56 74 51" fill="none" stroke="${cl}" stroke-width="1.6" stroke-linecap="round" opacity=".55"/>
      <path d="M50 3C77 15 95 47 66 88" fill="none" stroke="${cd}" stroke-width="1.4" opacity=".4"/>`;
  },
  pistache(u: string) {
    return `<defs>${rad(u + 'a', [[0, '#f6e9cb'], [.55, '#d8bd8e'], [1, '#9c7a4b']], .38, .32, .72)}${lin(u + 'b', [[0, '#b5d964'], [.5, '#76a531'], [1, '#6a3657']], 0, 0, 1, 1)}</defs>
      <ellipse cx="50" cy="52" rx="31" ry="43" fill="url(#${u}a)"/>
      <path d="M50 12C67 23 71 74 52 92C38 76 35 32 50 12Z" fill="url(#${u}b)"/>
      <path d="M50 12C39 29 38 70 52 92" fill="none" stroke="#7b5a31" stroke-width="1.6" opacity=".55"/>
      <ellipse cx="38" cy="35" rx="6" ry="12" fill="#fff" opacity=".4"/>`;
  },
  petala(u: string) {
    return `<defs>${lin(u + 'a', [[0, '#fffdf8'], [.55, '#f3e8d6'], [1, '#cdb795']], 0, 0, 1, 1)}</defs>
      <path d="M12 64C8 36 34 10 64 9C86 8 96 27 87 46C77 68 46 88 23 86C17 81 13 74 12 64Z" fill="url(#${u}a)"/>
      <path d="M22 72C40 60 59 41 78 20" fill="none" stroke="#fff" stroke-width="2.4" opacity=".7" stroke-linecap="round"/>
      <path d="M12 64C13 74 17 81 23 86C46 88 77 68 87 46" fill="none" stroke="#a58c66" stroke-width="1.5" opacity=".35"/>`;
  },
  caramelo(u: string) {
    return `<defs>${lin(u + 'a', [[0, '#ffd889'], [.45, '#f0a53d'], [1, '#a9550e']], 0, 0, 1, 1)}${rad(u + 'b', [[0, '#fff3c9', .95], [1, '#fff3c9', 0]], .3, .25, .45)}</defs>
      <path d="M22 17L78 13Q89 13 88 24L86 76Q86 87 75 87L25 89Q13 89 14 77L16 27Q16 18 22 17Z" fill="url(#${u}a)"/>
      <path d="M22 17L78 13Q89 13 88 24L86 76Q86 87 75 87L25 89Q13 89 14 77L16 27Q16 18 22 17Z" fill="url(#${u}b)"/>
      <path d="M26 22L72 19Q79 19 79 26L62 33L29 35Z" fill="#fff" opacity=".42"/>
      <path d="M20 82L80 80" stroke="#7a3a08" opacity=".35" stroke-width="3" stroke-linecap="round"/>`;
  },
  castanha(u: string) {
    return `<defs>${rad(u + 'a', [[0, '#d39a63'], [.55, '#8f5326'], [1, '#4f2a0e']], .38, .34, .75)}</defs>
      <path d="M50 18C73 18 87 38 85 59C83 81 67 93 50 93C32 93 15 81 15 59C15 38 28 18 50 18Z" fill="url(#${u}a)"/>
      <path d="M23 41C29 25 41 17 50 17C60 17 72 25 78 41C66 34 34 34 23 41Z" fill="#dcb68b"/>
      <path d="M30 36L33 26M40 33L41 21M50 32V19M60 33L59 21M70 36L67 26" stroke="#a07648" stroke-width="1.6" opacity=".7"/>
      <path d="M50 5L55 18H45Z" fill="#6b3d18"/>
      <ellipse cx="36" cy="55" rx="7" ry="12" fill="#fff" opacity=".22"/>`;
  },
  casquinha(u: string) {
    return `<defs>${lin(u + 'a', [[0, '#f0c27e'], [.6, '#d39a52'], [1, '#a66a2c']], 0, 0, 1, 1)}<clipPath id="${u}c"><path d="M10 30L88 13L62 90Z"/></clipPath></defs>
      <path d="M10 30L88 13L62 90Z" fill="url(#${u}a)"/>
      <g clip-path="url(#${u}c)" stroke="#8a5220" stroke-width="3.2" opacity=".55">
        ${[-40, -20, 0, 20, 40, 60, 80, 100].map((x: number) => `<path d="M${x} 0L${x + 60} 100"/><path d="M${x + 60} 0L${x} 100"/>`).join('')}
      </g>
      <path d="M10 30L88 13" stroke="#fff" stroke-width="2" opacity=".5"/>`;
  },
  limao(u: string) {
    const gomos = Array.from({ length: 8 }, (_: unknown, k: number) => {
      const a0 = (k * 45 + 4) * Math.PI / 180, a1 = ((k + 1) * 45 - 4) * Math.PI / 180, am = (a0 + a1) / 2;
      const p = (a: number, r: number) => `${(50 + Math.cos(a) * r).toFixed(1)} ${(50 + Math.sin(a) * r).toFixed(1)}`;
      return `<path d="M${p(am, 4)}L${p(a0, 34)}A34 34 0 0 1 ${p(a1, 34)}Z" fill="url(#${u}g)"/>`;
    }).join('');
    return `<defs>${rad(u + 'a', [[0, '#ffe778'], [.85, '#f1c51f'], [1, '#d4a10f']], .4, .35, .7)}${rad(u + 'g', [[0, '#fff6c4'], [1, '#f4d856']], .5, .5, .5, 'gradientUnits="userSpaceOnUse" cx="50" cy="50" r="36"')}</defs>
      <circle cx="50" cy="50" r="46" fill="url(#${u}a)"/>
      <circle cx="50" cy="50" r="40" fill="#fffbe8"/>
      ${gomos}
      <circle cx="50" cy="50" r="3.5" fill="#fffbe8"/>
      <path d="M22 26A40 40 0 0 1 50 10" stroke="#fff" stroke-width="3" fill="none" opacity=".55" stroke-linecap="round"/>`;
  },
  abacaxi(u: string) {
    const fibras = Array.from({ length: 9 }, (_: unknown, k: number) => {
      const a = (-86 + k * 9.5) * Math.PI / 180;
      return `<path d="M${(18 + Math.cos(a) * 14).toFixed(1)} ${(86 + Math.sin(a) * 14).toFixed(1)}L${(18 + Math.cos(a) * 64).toFixed(1)} ${(86 + Math.sin(a) * 64).toFixed(1)}"/>`;
    }).join('');
    return `<defs>${rad(u + 'a', [[0, '#fff3a6'], [.55, '#ffd23f'], [1, '#f0a81c']], .1, .9, 1)}</defs>
      <path d="M18 86L22 14A72 72 0 0 1 88 76Z" fill="url(#${u}a)"/>
      <g stroke="#e59a12" stroke-width="1.6" opacity=".55" stroke-linecap="round">${fibras}</g>
      <path d="M22 14A72 72 0 0 1 88 76" fill="none" stroke="#8b6a1d" stroke-width="9"/>
      <path d="M22 14A72 72 0 0 1 88 76" fill="none" stroke="#c49a2c" stroke-width="9" stroke-dasharray="5 6" opacity=".9"/>
      <path d="M18 86L22 14" stroke="#fff6c8" stroke-width="2.4" opacity=".7"/>
      <path d="M24 74L30 30" stroke="#fff" stroke-width="3" opacity=".35" stroke-linecap="round"/>`;
  },
  mirtilo(u: string) {
    return `<defs>${rad(u + 'a', [[0, '#8a90ff'], [.45, '#3b3fb0'], [1, '#13144d']], .36, .32, .78)}${rad(u + 'b', [[0, '#d6dcff', .75], [1, '#d6dcff', 0]], .4, .4, .6)}</defs>
      <circle cx="50" cy="54" r="38" fill="url(#${u}a)"/>
      <circle cx="50" cy="54" r="38" fill="url(#${u}b)" opacity=".45"/>
      <path d="M50 17l4 6 7-1-3 6 5 5-7 1-6 5-6-5-7-1 5-5-3-6 7 1z" fill="#191a57"/>
      <ellipse cx="36" cy="44" rx="7" ry="10" fill="#fff" opacity=".28" transform="rotate(-25 36 44)"/>`;
  },
  flor(u: string) {
    const petalas = Array.from({ length: 5 }, (_: unknown, k: number) => `<ellipse cx="50" cy="27" rx="14" ry="24" fill="url(#${u}a)" transform="rotate(${k * 72} 50 50)"/>`).join('');
    return `<defs>${lin(u + 'a', [[0, '#ffffff'], [1, '#f2cfe1']], 0, 0, 0, 1)}${rad(u + 'b', [[0, '#ffe07a'], [1, '#e9a91d']], .4, .4, .6)}</defs>
      ${petalas}<circle cx="50" cy="50" r="10" fill="url(#${u}b)"/>
      <circle cx="47" cy="47" r="1.6" fill="#a8620b"/><circle cx="53" cy="49" r="1.6" fill="#a8620b"/><circle cx="49" cy="54" r="1.6" fill="#a8620b"/>`;
  },
  chocolate(u: string) {
    return `<defs>${lin(u + 'a', [[0, '#7a4524'], [1, '#2a1306']], 0, 0, 1, 1)}</defs>
      <path d="M18 30L60 13L89 40L74 85L27 80L11 56Z" fill="url(#${u}a)"/>
      <path d="M18 30L60 13L56 40Z" fill="#8d532d" opacity=".9"/>
      <path d="M56 40L89 40L74 85Z" fill="#1c0c03" opacity=".45"/>
      <path d="M22 31L58 17" stroke="#c48a5c" stroke-width="2" opacity=".6" stroke-linecap="round"/>`;
  },
  morango(u: string) {
    const sementes = [[38, 44], [52, 40], [64, 46], [44, 56], [58, 58], [36, 66], [50, 70], [62, 70], [48, 82]].map(([x, y]: number[]) => `<ellipse cx="${x}" cy="${y}" rx="1.6" ry="2.6" fill="#ffe28e"/>`).join('');
    return `<defs>${rad(u + 'a', [[0, '#ff6a6e'], [.6, '#df2340'], [1, '#8f0f25']], .38, .35, .75)}</defs>
      <path d="M50 94C29 81 13 60 16 40C18 26 33 21 50 25C67 21 82 26 84 40C87 60 71 81 50 94Z" fill="url(#${u}a)"/>
      ${sementes}
      <path d="M50 27L37 12L46 23L31 19L44 29L50 20L56 29L69 19L54 23L63 12Z" fill="#3f9a3a"/>
      <ellipse cx="34" cy="44" rx="5" ry="10" fill="#fff" opacity=".28" transform="rotate(-20 34 44)"/>`;
  },
  framboesa(u: string) {
    const bolinhas = [];
    for (let row = 0; row < 5; row++) for (let i = 0; i <= 4 - Math.floor(row / 2); i++) {
      const n = 5 - Math.floor(row / 2), x = 50 + (i - (n - 1) / 2) * 14 + (row % 2 ? 5 : 0), y = 28 + row * 13;
      bolinhas.push(`<circle cx="${x}" cy="${y}" r="8.5" fill="url(#${u}a)"/><circle cx="${x - 2.5}" cy="${y - 2.5}" r="2.2" fill="#fff" opacity=".5"/>`);
    }
    return `<defs>${rad(u + 'a', [[0, '#ff7c9c'], [1, '#b8123f']], .4, .35, .6)}</defs>${bolinhas.join('')}`;
  },
  gota(u: string, c: string = '#c9741f') {
    return `<defs>${lin(u + 'a', [[0, mix(c, '#ffffff', .35)], [.6, c], [1, mix(c, '#000000', .35)]], 0, 0, 1, 1)}</defs>
      <path d="M50 6C63 30 79 46 79 63C79 81 66 93 50 93C34 93 21 81 21 63C21 46 37 30 50 6Z" fill="url(#${u}a)"/>
      <ellipse cx="39" cy="60" rx="6" ry="12" fill="#fff" opacity=".45" transform="rotate(-15 39 60)"/>`;
  },
  /* ── ingredientes novos para o Sabor Retrô ── */
  uva(u: string) {
    const bagos = [[50, 30], [36, 40], [64, 40], [28, 54], [50, 52], [72, 54], [38, 67], [62, 67], [50, 80]]
      .map(([x, y]) => `<circle cx="${x}" cy="${y}" r="11.5" fill="url(#${u}a)"/><ellipse cx="${x - 4}" cy="${y - 4.5}" rx="3" ry="4" fill="#fff" opacity=".38" transform="rotate(-25 ${x - 4} ${y - 4.5})"/>`)
      .join('');
    return `<defs>${rad(u + 'a', [[0, '#c48ad6'], [.5, '#7b2f87'], [1, '#3b0f45']], .36, .32, .75)}</defs>
      <path d="M50 21C51 13 55 7 62 4" stroke="#6b4a1f" stroke-width="3.2" fill="none" stroke-linecap="round"/>
      <path d="M53 14C62 6 76 7 84 15C74 19 62 20 53 14Z" fill="#5f9a3a"/>
      ${bagos}`;
  },
  maracuja(u: string) {
    const sementes = Array.from({ length: 16 }, (_: unknown, k: number) => {
      const a = k * 2.4, r = 6 + (k % 5) * 6.2;
      const x = 50 + Math.cos(a) * r, y = 52 + Math.sin(a) * r * .92;
      return `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="3.6" ry="4.6" fill="#2b1a0a" transform="rotate(${(a * 57) | 0} ${x.toFixed(1)} ${y.toFixed(1)})"/><circle cx="${(x - 1).toFixed(1)}" cy="${(y - 1.4).toFixed(1)}" r="1.1" fill="#fff" opacity=".5"/>`;
    }).join('');
    return `<defs>${rad(u + 'a', [[0, '#ffe27a'], [.7, '#f5b52e'], [1, '#d88a12']], .45, .42, .62)}${rad(u + 'b', [[0, '#b7d36a'], [.85, '#6f8f2a'], [1, '#4c6a1c']], .5, .5, .55)}</defs>
      <circle cx="50" cy="52" r="45" fill="url(#${u}b)"/>
      <circle cx="50" cy="52" r="39" fill="#f8f1d8"/>
      <circle cx="50" cy="52" r="35" fill="url(#${u}a)"/>
      ${sementes}
      <path d="M22 34A36 36 0 0 1 46 17" stroke="#fff" stroke-width="3" fill="none" opacity=".5" stroke-linecap="round"/>`;
  },
  baunilha(u: string) {
    const petalas = [0, 72, 144, 216, 288].map(r => `<path d="M50 50C40 34 41 14 50 7C59 14 60 34 50 50Z" fill="url(#${u}a)" transform="rotate(${r} 50 50)"/>`).join('');
    return `<defs>${lin(u + 'a', [[0, '#fffbea'], [.6, '#f7e7b5'], [1, '#e3c477']], 0, 0, 0, 1)}${rad(u + 'b', [[0, '#fff1a8'], [1, '#e6b02a']], .4, .4, .6)}</defs>
      ${petalas}
      <path d="M50 50C44 58 44 66 50 72C56 66 56 58 50 50Z" fill="#f3d36b"/>
      <circle cx="50" cy="50" r="7" fill="url(#${u}b)"/>`;
  },
  fava(u: string) {
    return `<defs>${lin(u + 'a', [[0, '#6a4127'], [.5, '#3d2213'], [1, '#1d0e06']], 0, 0, 1, 1)}</defs>
      <path d="M14 86C30 66 52 40 84 12C88 10 91 13 89 17C62 47 40 72 20 91C17 94 11 90 14 86Z" fill="url(#${u}a)"/>
      <path d="M22 84C40 64 58 44 82 20" stroke="#8a5a36" stroke-width="1.6" opacity=".6" fill="none" stroke-linecap="round"/>
      <path d="M84 12C86 8 90 6 93 7" stroke="#3d2213" stroke-width="3" stroke-linecap="round" fill="none"/>`;
  },
  granulado(u: string, c: string = '#ff7aa2') {
    const cores = [c, '#ffd166', '#6fd3ff', '#ffffff', '#a6e36b', '#c08bff'];
    const R = rng(hashStr(u));
    const pecas = Array.from({ length: 9 }, (_: unknown, k: number) => {
      const x = 14 + R() * 72, y = 14 + R() * 72, a = (R() * 180) | 0;
      return `<rect x="${(x - 9).toFixed(1)}" y="${(y - 3).toFixed(1)}" width="18" height="6" rx="3" fill="${cores[k % cores.length]}" transform="rotate(${a} ${x.toFixed(1)} ${y.toFixed(1)})"/>`;
    }).join('');
    return `<g opacity=".95" stroke="rgba(0,0,0,.08)" stroke-width=".6">${pecas}</g>`;
  },
  cereja(u: string) {
    return `<defs>${rad(u + 'a', [[0, '#ff6b78'], [.6, '#d0142f'], [1, '#6e0414']], .36, .32, .72)}</defs>
      <path d="M52 50C54 30 62 16 78 8" stroke="#4d7a2a" stroke-width="3.4" fill="none" stroke-linecap="round"/>
      <path d="M66 14C74 6 86 7 92 14C84 18 74 19 66 14Z" fill="#5f9a3a"/>
      <circle cx="48" cy="66" r="25" fill="url(#${u}a)"/>
      <ellipse cx="39" cy="57" rx="6" ry="9" fill="#fff" opacity=".45" transform="rotate(-25 39 57)"/>`;
  },
};
