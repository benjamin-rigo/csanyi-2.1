import { textVariants } from '@/components/ui/typography';
/** Közös admin elrendezés (2.1): szakasz, cím, sor, üres állapot (Fiókok és Galéria fül). */
export const SECTION = 'flex flex-col gap-4';
export const H2 = textVariants({ role: 'heading' });
export const ROW = 'flex flex-wrap items-start justify-between gap-4 rounded-2xl bg-card px-5 py-4';
export const EMPTY = 'items-start bg-card text-left';
