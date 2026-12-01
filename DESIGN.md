---
name: Színhang 2.1
description: Képek, amelyek megszólalnak. shadcn/ui (aria-nova, React Aria) krém–fekete arculattal; a téma az egyetlen forrás, a komponensek csak ezt követik.
colors:
  background: "#ede6df"        # krém: oldal, rajzterület
  foreground: "#111111"        # szöveg és ikon; krémen 15,27:1
  card: "#f6f1ec"              # világos felület: panel, kártya, ablak, lenyíló
  popover: "#f6f1ec"
  primary: "#111111"           # művelet ÉS kiválasztás (fekete pill)
  primary-foreground: "#ede6df" # 15,27:1
  muted: "rgb(17 17 17 / 0.06)" # lágy felület: sáv, rámutatás, beágyazott doboz, állapotcímke
  muted-foreground: "#5a524c"  # halvány szöveg: kártyán 6,81:1, krémen 6,19:1, lágy felületen 5,48:1 (krémen) / 6,04:1 (kártyán)
  secondary: "rgb(17 17 17 / 0.06)"
  accent: "rgb(17 17 17 / 0.06)" # shadcn szerep: rámutatás, menü kiemelés (nem márkaszín)
  border: "rgb(17 17 17 / 0.10)" # csak szerkezeti határ (fejléc, panel), elemen soha
  input: "#5a524c"             # mező és jelölő kerete, 2 px; kártyán 6,81:1
  ring: "#111111"
  destructive: "#b42f17"       # 5%-os piros alapon 4,70:1
  brand: "#1f4d3a"             # mély zöld: logó, főoldal csempe, zöld szöveg (krémen 7,79:1). Kiválasztásra NEM.
  sand: "#e2d9cf"              # csak a főoldal csempéje
  field-color-1..8: "a hangmezők jelölőszínei (tokens.css)"
  viewer: "#111111 alap, #ede6df szöveg (.dark)"
typography:
  heading: { fontFamily: "Bricolage Grotesque Variable", weight: 800 }
  body: { fontFamily: "Source Sans 3 Variable", weight: 400 }
  scale: { sm: 15px, base: 17px, lg: 19px, xl: 24px, 2xl: 30px, 3xl: 38px }
  min: 15px
rounded:
  sm: 8px     # belső apró elem: bélyegkép, mezőbe tett gomb, színminta helyett
  md: 12px    # beágyazott doboz, listasor, figyelmeztetés
  lg: 12px    # mező, szövegdoboz, lenyíló (shadcn: rounded-lg)
  xl: 16px    # kártya, ablak (shadcn: rounded-xl)
  pill: 9999px # minden vezérlő: gomb, fül, eszköz, kapcsoló, címke, csúszka
controls:
  sm: 40px    # sávban (fülsor, eszköztár) és a szerkesztő paneljein
  default: 48px
  lg: 56px
  track: 48px # 4 + 40 + 4: a sáv ugyanolyan magas, mint egy alap gomb
spacing: "Tailwind skála, csak ezek: 0.5 1 2 3 4 5 6 8 10 12 16 24 32 (2–128 px); folyékony clamp() térköz nincs, a nagy szakaszközök lépcsőben (pl. py-16 md:py-24 lg:py-32)"
focus: "3 px fekete gyűrű, 2 px rés a háttér színével; azonnal jelenik meg (nincs átmenet)"
---

# Színhang 2.1 design rendszer

> **Állapot (2026-12-01):** a komponensek most a gyári shadcn (aria-nova) változatok, felülírás nélkül; a téma csak a színeket adja, a fő szín (`primary`) a zöld. Az ív- és betűskála a shadcn/Tailwind alapértéke. Az alábbi receptek (méretek, pill, 2 px keret, fekete kiválasztás) a következő hangolási kör céljai, még nincsenek bevezetve; bevezetésük csak a témán és a `cva` változatokon át történhet.

Ez az egyetlen forrás. A shadcn témája (`src/index.css`: `:root`, `.dark`, `@theme inline`) ezt képezi le; a komponensek (`src/components/ui`) csak a `cva` változataikban térnek el a gyáritól, és csak az itt leírt receptek szerint. Új szín, ív, magasság vagy térköz előbb ide kerül, mérve, utána a témába.

## Alapelv

Két közönség, egy nyelv. Krém alap, fekete szöveg és fekete művelet, nagy betű, nagy célterület, jól látható fókusz. A díszítés helyett a rend: kevés felület, kevés szín, minden érték tokenből.

60–30–10: krém felületek 60%, fekete (szöveg, művelet, kiválasztás) 30%, minden más (zöld márka, hangmező-színek, piros hiba) legfeljebb 10%.

## Felületek

Három szint, nem több:

1. **Alap** (`background`, krém): oldal, rajzterület.
2. **Világos felület** (`card`): panel, kártya, ablak, lenyíló.
3. **Lágy felület** (`muted`, a szöveg színe 6%-on): sáv, rámutatás, beágyazott doboz, állapotcímke. Átlátszó, ezért bármelyik felületen ugyanúgy működik, és nem kell kontextus szerinti szín.

Szerkezeti határ (fejléc alja, panel széle) a `border` (10%), elemen soha. A kártya a felületével válik el, nem kerettel.

## Kiválasztás és állapot

- **Kiválasztva:** fekete pill krém felirattal (`primary`). Fül, eszköz, oldalmenü, szegmentált választó egyformán.
- **Sáv:** a választók egy lágy felületű pill sávban ülnek (fülsor, eszköztár), 4 px-es belső margóval, így a sáv 48 px.
- **Rámutatás:** lágy felület (`muted`); sávban a sáv fölé még egy lágy réteg.
- **Fókusz:** 3 px fekete gyűrű 2 px réssel, minden elemen ugyanaz, azonnal.
- **Letiltva:** 50% átlátszóság a helyén, mellette rövid ok. Nem tűnik el.
- **Hiba:** piros szöveg 5%-os piros alapon; mező: piros keret.

## Vezérlők

| Elem | Recept |
| --- | --- |
| Fő gomb | fekete pill, krém felirat, 48 px; nézetenként egy |
| Másodlagos gomb | átlátszó, 2 px fekete keret, fekete felirat; rámutatva fekete |
| Szellem gomb | átlátszó, rámutatva lágy felület |
| Halvány piros gomb | piros felirat 5%-os piros alapon (rámutatva 8%) |
| Veszélyes megerősítés | tömör piros, fehér felirat (csak megerősítő ablakban) |
| Mező | 48 px, 2 px `input` keret, `card` alap, 12 px ív, 17 px betű |
| Fül, eszköz | 40 px pill a 48 px-es sávban; kiválasztva fekete |
| Címke (badge) | 28 px pill, 15 px félkövér; állapot: lágy felület; kiemelt: fekete |
| Kártya | `card`, 16 px ív, nincs keret, nincs árnyék |
| Ablak, lenyíló | `card`, 16 / 12 px ív, csak ezeknek van árnyéka |

Méret: alapból 48 px (a lapozó gombsora is, minden szélességben); 40 px (`sm`) csak sávban és a szerkesztő paneljein; 56 px (`lg`) csak a belépési oldalak küldés gombja és a gyerek fő gombja (Felfedezés indítása). Méretet osztállyal felülírni tilos.

## Ikon

Lucide, 2 px vonal. Méret: 16 (kis gombban, címkében), 20 (alap), 24 (feltöltő mezőben). Ugyanaz, mint a shadcn gombok ikonja (`size-4`, `size-5`).

## Ívek

Vezérlő mindig pill. Konténer 12 px (beágyazott) vagy 16 px (kártya, ablak). Kivétel csak a főoldal nagy csempéje. Egymásba ágyazva: d = keret + belső margó; d ≤ R/2: belső = R − d; R/2 < d ≤ R: belső = R/2; d > R: a belső elem saját ívét kapja, de nem nagyobbat a külsőnél. A kép tartalom, nem doboz: 8 px.

## Betű

Címsor: Bricolage Grotesque, 800. Szöveg: Source Sans 3. Skála: 15 / 17 / 19 / 24 / 30 / 38 px, a Tailwind `text-sm … text-3xl` osztályai pontosan ezek (`@theme`). A legkisebb szöveg 15 px. Segítő szöveg 15 px halvány; címke 17 px félkövér.

## Térköz

Csak a Tailwind skála lépései: 2, 4, 8, 12, 16, 20, 24, 32, 40, 48, 64, 96, 128 px; a nagy szakaszközök szélesség szerint lépcsőznek, nem folyékonyan. Ugyanaz a viszony ugyanazzal az értékkel:

- vezérlőn belül ikon és felirat: 8;
- mező címke, mező, segítő szöveg között: 8;
- mezők és csoportok között egy panelen: 24;
- szakaszok között: 32;
- panel és kártya belső margója: 24 (sűrű listasor: 12 × 12);
- sávban az elemek között: 4.

## Tilos

- Semleges szürke; minden halvány szín a fekete átlátszó változata a krémen.
- 1 px-es keret elemen; homok a homokon; lágy felület lágy felületen kétszer.
- Új szín, ív, magasság vagy térköz a komponensben vagy az oldalon. Előbb ide, aztán a témába.
- A kiválasztás más jelölése, mint a fekete pill.
- Animált fókuszgyűrű.
- Zöld kiválasztásra vagy műveletre (a zöld márkaszín). Egyetlen kivétel: az Első lépések útmutató kerete zöld, hogy ne keveredjen a fekete fókusszal.
- Kerek jelölőnégyzet: a jelölőnégyzet íve 4 px, a rádiógomb kör.

## Ismert hiányok

- A gyerek oldal (lapozó) sötét témája a `.dark` osztályból jön; saját receptje a `src/index.css` „Lapozó” részében.
- A Freesound-lista és a feltöltő mező saját elrendezésű, a színeit ebből a fájlból veszi.
