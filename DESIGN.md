---
name: Színhang 2.1
description: Ahol a képek megszólalnak. shadcn/ui (aria-nova, React Aria) krém–zöld témával; a téma és a komponensek cva-változatai az egyetlen forrás.
colors:
  background: "#ede6df"
  foreground: "#111111"
  card: "#f6f1ec"
  popover: "#f6f1ec"
  primary: "#1f4d3a"
  primary-foreground: "#ede6df"
  secondary: "rgb(31 77 58 / 0.08)"
  muted: "rgb(31 77 58 / 0.05)"
  muted-foreground: "#5a524c"
  accent: "rgb(31 77 58 / 0.08)"
  border: "rgb(17 17 17 / 0.1)"
  input: "#5a524c"
  ring: "#1f4d3a"
  destructive: "#992510"
  success: "#2b6b3f"
  warning: "#8a5a00"
  info: "#1f4f7a"
  sand: "#e2d9cf"
  dark-background: "#111111"
  dark-card: "#1c1a19"
  dark-foreground: "#ede6df"
  dark-muted-foreground: "#b8aea5"
  dark-brand: "#7fc8a0"
  dark-destructive: "#ff7a63"
  field-color-1: "#f59e0b"
  field-color-2: "#2563eb"
  field-color-3: "#db2777"
  field-color-4: "#16a34a"
  field-color-5: "#7c3aed"
  field-color-6: "#0d9488"
  field-color-7: "#ea580c"
  field-color-8: "#dc2626"
typography:
  display:
    fontFamily: "Bricolage Grotesque Variable, sans-serif"
    fontSize: "2.5rem / 4rem (md) / 6rem (lg)"
    fontWeight: 800
    lineHeight: 1
    letterSpacing: "-0.03em"
  title:
    fontFamily: "Bricolage Grotesque Variable, sans-serif"
    fontSize: "2rem / 2.5rem (md)"
    fontWeight: 800
    lineHeight: 1.1
    letterSpacing: "-0.02em"
  heading:
    fontFamily: "Bricolage Grotesque Variable, sans-serif"
    fontSize: "1.5rem"
    fontWeight: 700
    lineHeight: 1.25
  subheading:
    fontFamily: "Source Sans 3 Variable, system-ui, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 600
    lineHeight: 1.3
  body:
    fontFamily: "Source Sans 3 Variable, system-ui, sans-serif"
    fontSize: "1.0625rem (pedagógus) / 1.25rem (gyerek)"
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: "Source Sans 3 Variable, system-ui, sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 600
    lineHeight: 1.4
  meta:
    fontFamily: "Source Sans 3 Variable, system-ui, sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 400
    lineHeight: 1.4
rounded:
  sm: "4px"
  md: "8px"
  xl: "16px"
  3xl: "24px"
  pill: "9999px"
spacing:
  "1": "4px"
  "2": "8px"
  "4": "16px"
  "6": "24px"
  "8": "32px"
  "12": "48px"
  "16": "64px"
  "24": "96px"
  "32": "128px"
  tight: "8px"
  related: "16px (tágas md: 24px)"
  group: "32px (tágas md: 48px)"
  section: "48px (tágas: 64px, md: 96px, lg: 128px)"
  page: "16px (md: 24px, tágas lg: 48px)"
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.primary-foreground}"
    rounded: "{rounded.pill}"
    height: "48px (gyerek: 56px)"
    padding: "0 24px; ikon felől (48-20)/2-2 = 12px"
  button-outline:
    backgroundColor: "{colors.background}"
    textColor: "{colors.foreground}"
    rounded: "{rounded.pill}"
    height: "48px"
    padding: "0 22px + 2px keret ({colors.input})"
  button-sm:
    rounded: "{rounded.pill}"
    height: "40px"
  button-lg:
    rounded: "{rounded.pill}"
    height: "56px"
  input:
    backgroundColor: "transparent"
    textColor: "{colors.foreground}"
    rounded: "{rounded.md}"
    height: "48px"
    padding: "8px 16px"
  tab-selected:
    backgroundColor: "{colors.card}"
    textColor: "{colors.primary}"
    rounded: "{rounded.pill}"
    height: "48px"
  item:
    backgroundColor: "transparent"
    textColor: "{colors.foreground}"
    rounded: "{rounded.md}"
    padding: "8px 16px (sm) / 16px"
  card:
    backgroundColor: "{colors.card}"
    textColor: "{colors.card-foreground}"
    rounded: "{rounded.xl}"
  dialog-kid:
    backgroundColor: "{colors.dark-card}"
    textColor: "{colors.dark-foreground}"
    rounded: "{rounded.xl}"
    width: "min(48rem, 100% - 2rem)"
---

# Design System: Színhang 2.1

## Overview

**Creative North Star: „A hallható kép”**

A felület visszahúzódik: a főszereplő a kép és a hangja, minden más nyugodt keret körülötte. A főoldal szlogenje („Ahol a képek megszólalnak.”) a rendszer mértéke: ami nem segíti a kép meghallgatását vagy elkészítését, az halk marad. Két közönségnek szól egy nyelven: vak, gyengénlátó és látó gyerekeknek (gyerek-sűrűség, nagy betű, nagy célterület, sötét lapozó), és pedagógusoknak (pedagógus-sűrűség, ugyanazok az elemek kisebb léptékben).

A vezérlők **nyugodtak és egyértelműek**: pill alakúak, jól eltalálhatók, kevés díszítéssel, erős és azonnali fókusszal. Az alap a gyári shadcn/ui (aria-nova, React Aria): a rendszer csak a témán (`src/index.css`: `:root`, `.dark`, `@theme inline`, `[data-density]`) és a komponensek `cva`-változatain (`src/components/ui`) keresztül tér el tőle. Oldalon, egyedi példányon méret, szín, ív vagy térköz nem írható felül.

**Key Characteristics:**
- Krém alap, mély zöld fő szín, fekete szöveg; a halvány felületek a zöld felé hangolva, semleges szürke nincs.
- Egy betűskála hét szereppel, egy sűrűségréteg (gyerek / pedagógus).
- Minden vezérlő pill; a magasságot a sűrűség adja (40 / 48 / 56 px).
- A kiválasztás zöld keret, a zöld kitöltés csak a nézet egyetlen fő gombja.
- A felolvasó forgatókönyve tervezési anyag: minden gyerek-képernyő felolvasva is érthető út.

## Colors

Kevés szín, mérve: krém felületek, fekete szöveg, egyetlen zöld hangsúly; a hangmezők színei csak a rajzon.

### Primary
- **Mély erdőzöld** (#1f4d3a): a nézet egyetlen fő művelete (kitöltött gomb), a kiválasztás kerete és felirata, a fókuszgyűrű, a márka. Krém felirattal 7,79:1.

### Neutral
- **Krém papír** (#ede6df): oldal és rajzterület alapja.
- **Világos kártya** (#f6f1ec): kártya, panel, ablak, lenyíló.
- **Tinta** (#111111): szöveg és ikon; krémen 15,27:1.
- **Meleg szürkésbarna** (#5a524c): halvány szöveg és mezőkeret; kártyán 6,81:1, krémen 6,19:1.
- **Zöldes fátyol** (`rgb(31 77 58 / .05–.08)`): sáv, rámutatás, beágyazott tipp. Átlátszó, ezért bármelyik felületen ugyanúgy működik.
- **Homok** (#e2d9cf): csak a főoldal csempéje.

### Állapotszínek
- **Téglavörös** (#992510): hiba, törlés. **Erdei siker** (#2b6b3f), **Okker figyelmeztetés** (#8a5a00), **Mélykék információ** (#1f4f7a): szövegként krémen legalább 4,5:1.

### Sötét téma (a lapozó, `.dark`)
- Fekete alap (#111111), sötét kártya (#1c1a19), krém szöveg (#ede6df), halvány szöveg (#b8aea5), menta márka (#7fc8a0, feketén 9,6:1). A gyerek ablaka is sötét.

### Named Rules
**Az Egy Hang Szabály.** A kitöltött zöld egy nézetben egyszer szerepel: a fő műveleten. Kiválasztás, címke, menüpont nem kap zöld kitöltést.
**A Nincs Szürke Szabály.** Halvány felület csak a zöld felé hangolt átlátszó szín; semleges szürke nincs.

## Typography

**Display Font:** Bricolage Grotesque (sans-serif tartalékkal)
**Body Font:** Source Sans 3 (system-ui tartalékkal)

**Character:** A Bricolage karakteres, széles címei adják a hangot; a Source Sans 3 nyugodt, jól olvasható szövegtörzs teljes magyar ékezetkészlettel.

### Hierarchy
A szerepek a témában vannak (`--text-*`), a méreteket a sűrűség adja (`[data-density]`), a `Text` / `textVariants` komponens alkalmazza őket. **Betűskála (2026-12-02, döntés): 4 px-es rácsra eső lépcsők** (a 15 és a 17 px a padló és a pedagógus szöveg miatt kivétel). Lépcsős töréspontok, `clamp()` nincs.

| Szerep | Pedagógus | Gyerek | Használat |
|---|---|---|---|
| Display (800) | 40 / 64 / 96 | ugyanaz | csak a főoldal nyitócíme |
| Title (800) | 32 | 40 / 48 (md) | oldalcím (h1), a főoldal szakaszcímei, a gyerek ablakának címe |
| Heading (700) | 24 | 32 | alcím, ablakcím, panel részletcíme |
| Subheading (600) | 20 | 24 | panel-, kártya- és szakaszcím |
| Body (400) | 17 | 20 | szövegtörzs |
| Label (600) | 17 | 20 | mező- és csoportcím (a szöveg méretében, félkövéren; döntés 2026-12-02) |
| Meta / kicsi (400) | 15 | 16 | segítő szöveg, időtartam, állapot |

Minden szint legalább 1,17-szerese az előzőnek; a címke a szöveg méretében, de félkövéren, a segédszöveg alatta kisebb.

### Named Rules
**A 15 px-es padló.** Ennél kisebb szöveg nincs, a gyengénlátók miatt.
**A Nincs Szemöldök Szabály.** Nagybetűs, ritkított címke a cím fölött nincs; a cím maga beszél.

## Layout

Egy oszlop régiónként: egy képernyő-régió minden blokkja ugyanahhoz a bal és jobb szélhez igazodik. Elrendezés csak flex/grid `gap`-pel; abszolút pozíció és beégetett méret nincs.

- **Térközskála:** 4, 8, 12, 16, 24, 32, 48, 64, 96, 128 px (a 12 2026-12-02 óta, a sorok közé). Ez a nyers skála; oldalon nem ezt, hanem a szerepeket használjuk.
- **Térköz-szerepek (2026-12-01):** az oldalakon csak ezek szerepelnek (`gap-related`, `mt-group`, `py-section`, `px-page`), nyers `mt-8` nem. Minden szint legalább másfélszerese az előzőnek, így a közelség mutatja, mi tartozik össze (Law of Proximity).
  - **Két sűrűség, ugyanazokkal a nevekkel:** alapból *tömör* (pedagógus és admin munkafelület: 8 / 16 / 32 / 48, nem nő a képernyővel, csak az oldalszél); a `[data-density="kid"]` oldalak (főoldal, lapozó, Súgó) *tágasak*, a szerepek a képernyővel nőnek.
  - `snug` 4: kis cím és a saját szövege (lásd lent).
  - `tight` 8: egy soron belül (ikon és szöveg, egymás melletti címkék).
  - `row` 12: sorok között (címke és mező, a kártya sorai, lista sorai, linkek sortávja). Döntés 2026-12-02: a 8 sorok között szűknek hatott.
  - **Cím és a hozzá tartozó szöveg, a cím mérete szerint (döntés 2026-12-02):** `title` és `display` szerepű cím (oldalcím, ablakcím) alatt `tight` (8); minden kisebb cím (`heading`, `subheading`, kártya, listasor, hangkártya) alatt `snug` (4). Nagyobb betű mellett ugyanakkora köz szorosabbnak hat; a sormagasság (1,3–1,5) is hozzáad a látott közhöz, ezért a cím és a saját szövege szorosabb, mint a sorok közti `row`. Összevetés: `docs/design-javaslatok/cim-alatti-koz.html`. Ha a cím alatt nem szöveg, hanem címke- vagy gombsor áll, az külön sor: `row` (12).
  - **Sortáv (döntés 2026-12-02):** minden szöveg (törzs, kicsi, címke, mezőcím) 150%; a címsorok (`display`, `title`, `heading`, `subheading`) a saját, szorosabb sortávjukat tartják.
  - `related` 16 / md 24: egy csoport tagjai (kártyák egymás közt, bekezdések; nagy cím és a szövege, lásd lent).
  - `group` 32 / md 48: csoportok egy szakaszon belül (szakaszcím és tartalma, szöveg és gombsor); a sáv széle, ahol a háttérszín vált.
  - `section` 48 tömör; tágas 64 / md 96 / lg 128: szakaszok között azonos háttéren.
  - **Hero (képes sáv):** legalább a képernyő 60%-a (`--hero-min-h`), a tartalom függőlegesen középen; tükörszimmetrikus. Fent a fejléc sora, lent egy vele azonos magasságú sor (a kép felirata), köztük a tartalom `group` közzel; így a tartalom fölött és alatt egyenlő a szabad tér.
  - `page` 16 / md 24 / lg 48: az oldal bal és jobb széle.
  - Ellenőrzés: a mérőszkript jelzi a skálán kívüli értéket, és ha egy cím nincs közelebb a saját tartalmához, mint az előtte lévőhöz.
- **Sűrűség:** `[data-density="kid"]` a főoldalon, a lapozóban és a Súgóban: 20 px-es szöveg, 56 px-es vezérlő, nagy kapcsoló. Alapból pedagógus: 17 px, 48 px.
- **Pedagógus oldal (döntés 2026-12-02):** 768 px-től fix bal oldalsáv (18 rem), alul a profil; alatta fejléc és kicsúszó menü. A sáv és a tartalom felső margója azonos (24 px), a logó blokkja és az oldal fejléce fixen 96 px magas (`--page-head-h`), a tartalmuk függőlegesen középen áll; így a logó és az oldalcím egy sávban, a menü és a tartalom első eleme egy vonalban kezdődik, és a menü oldalváltáskor nem mozdul.
- **Lapozó:** három soros rács (fejléc, kép, gombsor). Az érintőfelület a teljes képernyő; a fejléc és a gombsor a képernyőhöz igazodik (legfeljebb 48 rem széles oszlop), nem a képhez, így a gombok minden képnél ugyanott vannak. Telefonon a gombsor két sor.
- **Szerkesztő:** fejléc (64 px), alatta rács: rajzterület és oldalpanel (344 / 384 px). A panel fülsora fent marad, a tartalom görget. 768 px alatt nem használható, üzenetet mutat.

## Elevation & Depth

Lapos rendszer: a rétegeket tónus választja el, nem árnyék. Szintek: alap, panel (`card`), kártya a panelen (`raised`: a panel színéből és a szöveg színéből keverve, egy fokkal eltér; tömör szín, nem átlátszó fátyol; rámutatva `raised-hover`), lebegő elem (ablak, lenyíló, a gyári shadcn árnyékával). Döntés 2026-12-02.

**Keretek (döntés 2026-12-02):** keretet csak az kap, ami kattintható vagy jelöl: gomb (2 px), billentyűjel (2 px), beviteli mező. Tartalom-doboz (infódoboz, hangkártya, listasor) nem kap keretet, csak `raised` felületet.

### Named Rules
**A Tónus, nem árnyék Szabály.** Kártyán nincs keret és nincs árnyék; csak a lebegő elemek kapnak árnyékot.

**A Szöveg a képen Szabály (döntés 2026-12-02).** Képes kártyán és csempén a kép a háttér, a szöveg rajta áll, alatta egyenletes 70%-os `background` fátyol, minden képes kártyán ugyanannyi. A képen csak világos (`foreground`) szöveg áll, halvány szürke (`muted-foreground`) soha, a leírás és a mellékszöveg sem. Mérve a kép legvilágosabb (fehér) pontján: 5,75:1, így bármilyen méretű világos szöveg olvasható rajta. A kép kontrasztja 125% (`contrast-125`), hogy a fátyol alatt is látsszanak a színei; a fehér fehér marad, így a mérés érvényes. Elrendezés: a `Card` `cover` változata (kép, fátyol, tartalom egy rácscellában). Kivétel a nyitókép: rögzített, mért kép, 65%-os fátyollal. A főoldal téma-csempéje 4:3 arányú, mint a projektkártya képe (döntés 2026-12-02).

## Shapes

Vezérlő mindig pill. Szöveges gomb térköze (2026-12-02, döntés): a külső széltől mérve, a keretet is beleszámolva a szöveg felőli oldal 24 px, az ikon felőli oldal 16 px, ikon és szöveg között 8 px; ikon nélkül mindkét oldal 24 px; minden gombméretre ugyanaz (a koncentrikus ikon szabályát váltja). Konténer: 4 px (színminta, belső apró elem), 8 px (mező, listasor, kép), 16 px (kártya, panel, ablak), 24 px (a főoldal csempéje). Ívek a térközskáláról, szorzó nélkül. Beágyazott ívek: d = keret + belső margó; d ≤ R/2 → belső = R − d; R/2 < d ≤ R → belső = R/2; d > R → saját ív, nem nagyobb a külsőnél.

**A koncentrikus ikon szabálya.** Ikonos pill vezérlőn az ikon a kerek végben középen ül: az ikon és a szél távolsága (kerettel) = (magasság − ikon) / 2; a felirat felőli oldalon a magasság fele. A `cva` számolja (`--h`, `--i`, `--b`), oldalon nem írható.

## Components

### Buttons
Nyugodt, egyértelmű pill.
- **Shape:** pill (9999px), minden változat 2 px-es kerettel (a kitöltöttnél átlátszó), így egyforma méretűek.
- **Méret:** kicsi 40 px (eszköztár, panel), alap 48 px (gyereknél 56), nagy 56 px; ikon 16 / 20 px.
- **Primary:** mély zöld, krém felirat; nézetenként egy.
- **Outline:** krém alap, 2 px `input` keret; rámutatva halvány zöld fátyol.
- **Ghost:** keret nélkül; rámutatva fátyol. **Destructive:** az outline alakja piros kerettel és felirattal, kitöltés nélkül (a halvány piros alap a környezetétől csak 1,2:1-gyel vált el; döntés 2026-12-02).
- **Focus:** 3 px-es, teljes erősségű zöld gyűrű, azonnal (a `transition` nem animálja).

### Fülek és eszközök (Tabs, Toggle)
- **Sáv:** fátyol alapú pill sáv.
- **Kiválasztva:** kártya alap, zöld felirat, 2 px-es zöld belső keret. Kitöltés nincs (az a fő gombé).
- **Nem kiválasztva:** halvány szöveg (#5a524c).

### Fields
- **Mező:** 48 px magas, 8 px ív, `input` keret, 16 px vízszintes margó; csak olvashatóan halvány fátyol.
- **Szerkezet:** mindig gyári `Field`, `FieldLabel`, `FieldDescription`, `FieldError`; kapcsoló és jelölő `Field orientation="horizontal"`, a sor legalább a vezérlő magasságú, a felirat valódi `<label>`.

### Listasor és hangkártya (Item)
- Gyári `Item`: 8 px ív, `muted` változat = `raised` felület keret nélkül, 16 px térköz. Hang, hangtár-találat, képkártya, a hangmezők listasora mind ebből a mintából épül; a kártya műveletei a jobb felső „…” menüben (gyári `dropdown-menu`, 40 px-es menüpontok).

### Cards
- Világos kártya, 16 px ív, keret és árnyék nélkül; cím a Subheading szerepből.

### Dialog
- Gyári ablak, a képernyő szélén mindig marad hely. Nagy változat (`size="lg"`): a gyerek oldal ablaka, sötét, 18 px-es szöveg, Title méretű cím, három egyforma gomb (szűk képernyőn egymás alatt). A címke és a leírás az ablak elemére kötve, hogy a felolvasó megnyitáskor bemondja.

### Navigation
- Oldalsáv menüpont: pill, 48 px, ikon koncentrikusan; az aktuális oldal zöld kerettel és zöld felirattal jelölve, mint a kiválasztott fül.

### Signature: a lapozó
- Sötét, teljes képernyős kép; fölötte fejléc (Témák, hányadik kép, Leírások kapcsoló), alatta Előző / A képről / Következő. A kép körüli sáv is simogatható. A fókuszkeret csak billentyűzetnél látszik.

## Do's and Don'ts

### Do:
- **Do** egy betűszerepet használj (`Text` / `textVariants`), és a sűrűséget a keret `data-density` attribútumával add meg.
- **Do** minden űrlapelemet gyári `Field`-családdal, minden sort `Item`-mel építs.
- **Do** ikonos gombnál add meg a `data-icon` jelölést, hogy a koncentrikus margó működjön.
- **Do** minden érintett képernyőt mérj 1440, 1024, 768 és 390 px-en, mielőtt késznek mondod.
- **Do** vakoknak szóló képernyőnél előbb írd le, mit mond a felolvasó, sorrendben, és addig tervezz, amíg az érthető út.

### Don't:
- **Don't** írj oldalon vagy egyedi példányon méretet, színt, ívet vagy térközt (`text-[…]`, `p-[…]`, `clamp()`); ha kell, hiányzik egy változat vagy token.
- **Don't** használj abszolút pozíciót elrendezésre.
- **Don't** használj zöld kitöltést kiválasztásra vagy címkére.
- **Don't** tegyél színezett felületet színezett felületre, és ne adj kártyának keretet vagy árnyékot.
- **Don't** hagyj 15 px-nél kisebb szöveget, 24 px-nél kisebb célterületet (gyereknél 48 alatt), vagy animált fókuszgyűrűt.
- **Don't** írj nagybetűs, ritkított címkét a cím fölé.
