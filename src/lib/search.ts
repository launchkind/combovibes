/**
 * Product search ranking. Works on the whole active catalogue in memory, which
 * lets it forgive typos and understand related words without extra database setup.
 */
export type Searchable = {
  name: string;
  slug: string;
  short_description?: string | null;
  description?: string | null;
  categories?: string[];
};

const STOP_WORDS = new Set(
  "a an and the for of to in on with me my is it under some any ke ka ki ko liye aur wala wali".split(" ")
);
/** True of nearly everything here, so ignored when the shopper typed something else too. */
const WEAK_WORDS = new Set(["gift", "product", "item"]);

/** Words shoppers use that product names often don't. Keys and values are singular. */
const RELATED: Record<string, string[]> = {
  jewellery: ["ring", "necklace", "pendant", "earring", "chain"],
  jewelry: ["ring", "necklace", "pendant", "earring", "chain"],
  makeup: ["eyeshadow", "palette"],
  cosmetic: ["eyeshadow", "palette"],
  flower: ["bouquet"],
  rose: ["bouquet"],
  teddy: ["plush"],
  toy: ["plush"],
  child: ["kid"],
  children: ["kid"],
  baby: ["kid"],
  hamper: ["combo"],
  girlfriend: ["women", "girl", "valentine", "lover"],
  gf: ["women", "girl", "valentine", "lover"],
  wife: ["women", "valentine", "lover"],
  sister: ["girl", "women"],
  boyfriend: ["valentine", "lover"],
  bf: ["valentine", "lover"],
  husband: ["valentine", "lover"],
  couple: ["valentine", "lover"],
  love: ["valentine", "lover"],
};

const singular = (w: string) => (w.length > 3 && w.endsWith("s") && !w.endsWith("ss") ? w.slice(0, -1) : w);

const WORD = new RegExp("[\\p{L}\\p{M}\\p{N}]+", "gu");

function words(text: string): string[] {
  return (text.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f'’]/g, "").match(WORD) ?? [])
    .map((w) => singular(w).replace("colour", "color"));
}

/** Edit distance where a swapped pair of letters counts as one mistake. */
function distance(a: string, b: string): number {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array<number>(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + cost);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
      }
    }
  }
  return d[a.length][b.length];
}

function isTypo(typed: string, word: string): boolean {
  if (typed.length < 4 || typed[0] !== word[0]) return false;
  const allowed = typed.length >= 7 ? 2 : 1;
  return Math.abs(typed.length - word.length) <= allowed && distance(typed, word) <= allowed;
}

function titleScore(token: string, list: string[]): number {
  let best = 0;
  for (const w of list) {
    if (w === token) return 10;
    if (w.startsWith(token)) best = Math.max(best, 7);
    else if (token.length >= 5 && w.includes(token)) best = Math.max(best, 4);
    else if (isTypo(token, w)) best = Math.max(best, 4);
  }
  return best;
}

function textScore(token: string, list: string[]): number {
  if (list.includes(token)) return 2;
  return token.length >= 4 && list.some((w) => w.startsWith(token)) ? 1 : 0;
}

/** `close` is true when nothing matched every word and these are the nearest products. */
export function searchProducts<T extends Searchable>(products: T[], query: string): { results: T[]; close: boolean } {
  const typed = words(query.slice(0, 80)).filter((w) => w.length > 1 && !STOP_WORDS.has(w));
  const specific = typed.filter((w) => !WEAK_WORDS.has(w));
  const tokens = Array.from(new Set(specific.length ? specific : typed));
  if (!tokens.length) return { results: [], close: false };

  const related = tokens.map((t) =>
    RELATED[t] ?? Object.entries(RELATED).find(([key]) => isTypo(t, key))?.[1] ?? []
  );

  const scored = products.map((product) => {
    const name = words(product.name);
    const extra = words(`${product.slug} ${(product.categories ?? []).join(" ")}`);
    const text = words(`${product.short_description ?? ""} ${product.description ?? ""}`);
    const score = (t: string) => Math.max(titleScore(t, name), titleScore(t, extra) * 0.6, textScore(t, text));

    let total = 0;
    let matched = 0;
    tokens.forEach((t, i) => {
      const s = Math.max(score(t), ...related[i].map((r) => score(r) * 0.5));
      if (s > 0) matched++;
      total += s;
    });
    return { product, total, matched };
  });

  const full = scored.filter((s) => s.matched === tokens.length);
  const close = full.length === 0;
  const results = (close ? scored.filter((s) => s.matched > 0) : full)
    .sort((a, b) => b.matched - a.matched || b.total - a.total)
    .map((s) => s.product);
  return { results, close: close && results.length > 0 };
}
