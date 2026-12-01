import hu from '../content/hu.json';

type Dict = { [key: string]: string | Dict };

/** Szöveg a tartalomfájlból, pontokkal elválasztott kulccsal, {név} helyettesítéssel. */
export function t(key: string, vars: Record<string, string | number> = {}): string {
  const value = key.split('.').reduce<string | Dict | undefined>(
    (node, part) => (node && typeof node === 'object' ? node[part] : undefined),
    hu as unknown as Dict,
  );
  if (typeof value !== 'string') {
    if (import.meta.env.DEV) console.warn(`Hiányzó szöveg: ${key}`);
    return key;
  }
  return value.replace(/\{(\w+)\}/g, (_, name: string) => String(vars[name] ?? `{${name}}`));
}

/** A -ból / -ből toldalék egy számhoz (3-ból, 4-ből, 10-ből, 20-ból): a szám kiejtett utolsó tagja dönt. */
export function fromSuffix(n: number): 'ból' | 'ből' {
  const back = new Set([3, 6, 8]);
  if (n % 10) return back.has(n % 10) ? 'ból' : 'ből';
  const tens = Math.floor(n / 10) % 10;
  if (tens) return [2, 3, 6, 8].includes(tens) ? 'ból' : 'ből';
  if (n % 1000) return 'ból';
  return 'ből';
}

/** Névelő szám előtt, a kiejtés szerint: „az” ha magánhangzóval kezdődik (egy, öt, ötven, ötszáz, ezer), különben „a”. */
export function articleFor(n: number): 'a' | 'az' {
  const s = String(n);
  if (n === 1 || (n >= 1000 && n < 2000)) return 'az';
  return s[0] === '5' && s.length <= 3 ? 'az' : 'a';
}

/** Lista vagy összetett szöveg a tartalomfájlból (pl. lépések), változatlan formában. */
export function tList<T>(key: string): T[] {
  const value = key.split('.').reduce<unknown>((node, part) => (node && typeof node === 'object' ? (node as Record<string, unknown>)[part] : undefined), hu);
  return Array.isArray(value) ? (value as T[]) : [];
}
