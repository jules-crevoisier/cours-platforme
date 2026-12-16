import { cx } from "./cx";

/**
 * Swatch — carré de couleur avec initiales, stable pour un même identifiant :
 * distingue un cours ou une SAÉ d'un coup d'œil dans les listes. Décoratif (le titre est écrit à côté).
 *
 *   <Swatch seed={course.id} text={course.title} />
 *   <Swatch seed={sae.id} text={sae.code ?? sae.title} size="lg" />
 */
/** Couleurs de couverture (fond + encre lisible dessus, ≥ 4,5:1) */
const COVERS = [
  { bg: "#ff6a3d", fg: "#17140f" }, // tomate
  { bg: "#ffd84d", fg: "#17140f" }, // surligneur
  { bg: "#3d4cff", fg: "#ffffff" }, // cobalt
  { bg: "#7fe0b4", fg: "#17140f" }, // menthe
  { bg: "#ff9ecb", fg: "#17140f" }, // rose
  { bg: "#b9a7ff", fg: "#17140f" }, // lilas
  { bg: "#17140f", fg: "#f4efe6" }, // encre
] as const;

const PATTERNS = [
  "radial-gradient(circle at 1px 1px, currentColor 1.5px, transparent 0) 0 0 / 14px 14px", // points
  "repeating-linear-gradient(135deg, currentColor 0 2px, transparent 2px 14px)", // hachures
  "linear-gradient(currentColor 1px, transparent 1px) 0 0 / 22px 22px, linear-gradient(90deg, currentColor 1px, transparent 1px) 0 0 / 22px 22px", // grille
  "repeating-radial-gradient(circle at 100% 100%, currentColor 0 2px, transparent 2px 16px)", // ondes
] as const;

function hash(s: string) {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
  return Math.abs(h);
}

/** « SAÉ 2.03 » → « 2.03 » ; « Développement web » → « DW » */
function initials(text: string) {
  const code = /\d+(?:\.\d+)?/.exec(text);
  if (code && code[0].length <= 4) return code[0];
  const words = text.trim().split(/\s+/).filter((w) => /^[\p{L}\d]/u.test(w) && w.length > 2);
  const letters = (words[0]?.[0] ?? text[0] ?? "?") + (words[1]?.[0] ?? "");
  return letters.toUpperCase();
}

const SIZE = { md: "size-10 text-sm", lg: "size-14 text-base" } as const;

export function Swatch({ seed, text, size = "md", className }: { seed: string; text: string; size?: keyof typeof SIZE; className?: string }) {
  const c = COVERS[hash(seed) % COVERS.length];
  return (
    <span
      aria-hidden="true"
      className={cx("flex shrink-0 items-center justify-center rounded-lg border-[1.5px] border-edge font-display font-bold tracking-tight", SIZE[size], className)}
      style={{ background: c.bg, color: c.fg }}
    >
      {initials(text)}
    </span>
  );
}

/**
 * Cover — couverture d'un cours ou d'une SAÉ : aplat de couleur, motif graphique et gros code (« 2.03 », « R2.02 »).
 * Décorative (le titre est écrit à côté) ; stable pour un même identifiant.
 *
 *   <Cover seed={course.id} text={course.title} label="S2" />
 */
export function Cover({
  seed,
  text,
  label,
  className,
}: {
  seed: string;
  text: string;
  label?: string;
  className?: string;
}) {
  const h = hash(seed);
  const c = COVERS[h % COVERS.length];
  const pattern = PATTERNS[Math.floor(h / 7) % PATTERNS.length];
  return (
    <div
      aria-hidden="true"
      className={cx("relative flex aspect-[16/9] flex-col justify-between overflow-hidden border-b-[1.5px] border-edge p-4", className)}
      style={{ background: c.bg, color: c.fg }}
    >
      <span className="absolute inset-0 opacity-[0.16]" style={{ background: pattern }} />
      <span className="relative font-mono text-xs font-medium tracking-wide uppercase">{label ?? ""}</span>
      <span className="font-display relative text-5xl leading-none font-bold tracking-tighter">{initials(text)}</span>
    </div>
  );
}
