---
name: Színhang
description: Képek, amelyek megszólalnak. HeroUI v3 alapkinézet türkiz-menta Színhang arculattal.
colors:
  accent: "#0b7366"
  accent-hover: "color-mix(in oklab, #0b7366 90%, #fcfcfc 10%)"
  accent-foreground: "#fcfcfc"
  accent-soft: "color-mix(in oklab, #0b7366 15%, transparent)"
  accent-soft-foreground: "color-mix(in oklab, #0b7366 70%, #18181b 30%)"
  background: "#eff8f5"
  surface: "#ffffff"
  default: "#e6f3ef"
  default-hover: "color-mix(in oklab, #e6f3ef 92%, #0b7366 8%)"
  surface-secondary: "#f1f8f6"
  surface-hover: "color-mix(in oklab, #ffffff 94%, #0b7366 6%)"
  foreground: "#18181b"
  muted: "#4f6b65"
  border: "#cfe5df"
  separator: "#d9ece7"
  field-border: "#6f948b"
  danger: "#c01a1f"
  warning: "#f5a524"
  brand-coral: "#ff6b57"
  brand-sun: "#ffc23d"
  brand-sky: "#7cc8ff"
  hs-viewer-bg: "#0b0b0c"
  hs-viewer-fg: "#fafafa"
  hs-caption-bg: "rgb(9 9 11 / 0.82)"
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
    fontFamily: "Source Sans 3 Variable, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "38px"
    fontWeight: 700
    lineHeight: 1.15
  title:
    fontFamily: "Source Sans 3 Variable, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "30px"
    fontWeight: 700
    lineHeight: 1.3
  heading:
    fontFamily: "Source Sans 3 Variable, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "24px"
    fontWeight: 700
  section:
    fontFamily: "Source Sans 3 Variable, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "19px"
    fontWeight: 600
    lineHeight: 1.3
  panel:
    fontFamily: "Source Sans 3 Variable, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "17px"
    fontWeight: 600
  body:
    fontFamily: "Source Sans 3 Variable, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "17px"
    fontWeight: 400
    lineHeight: 1.5
  small:
    fontFamily: "Source Sans 3 Variable, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "15px"
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: "Source Sans 3 Variable, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "15px"
    fontWeight: 500
rounded:
  swatch: "3px"
  base: "4px"
  field: "8px"
  content: "12px"
  pill: "999px"
spacing:
  space-0-5: "2px"
  space-1: "4px"
  space-2: "8px"
  space-3: "12px"
  space-4: "16px"
  space-5: "20px"
  space-6: "24px"
  space-8: "32px"
  space-10: "40px"
  space-12: "48px"
  space-16: "64px"
components:
  button-primary:
    backgroundColor: "{colors.accent}"
    textColor: "{colors.accent-foreground}"
    typography: "{typography.label}"
    rounded: "{rounded.pill}"
    padding: "0 16px"
    height: "36px"
  button-primary-hover:
    backgroundColor: "{colors.accent-hover}"
  button-outline:
    backgroundColor: "transparent"
    textColor: "{colors.accent}"
    typography: "{typography.label}"
    rounded: "{rounded.pill}"
    padding: "0 16px"
    height: "36px"
  button-outline-hover:
    backgroundColor: "{colors.accent-soft}"
  button-ghost:
    backgroundColor: "transparent"
    textColor: "{colors.foreground}"
    rounded: "{rounded.pill}"
    padding: "0 16px"
    height: "36px"
  button-secondary-viewer:
    backgroundColor: "{colors.default}"
    textColor: "{colors.accent-soft-foreground}"
    rounded: "{rounded.pill}"
    height: "36px"
  button-sm:
    rounded: "{rounded.pill}"
    padding: "0 12px"
    height: "32px"
  button-lg:
    typography: "{typography.body}"
    rounded: "{rounded.pill}"
    height: "40px"
  card:
    backgroundColor: "{colors.surface}"
    rounded: "{rounded.content}"
    padding: "16px"
  input:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.foreground}"
    rounded: "{rounded.field}"
    padding: "8px 12px"
  tag-selected:
    backgroundColor: "{colors.accent}"
    textColor: "{colors.accent-foreground}"
    rounded: "{rounded.pill}"
    padding: "0 12px"
  chip-accent-soft:
    backgroundColor: "{colors.accent-soft}"
    textColor: "{colors.accent-soft-foreground}"
    typography: "{typography.small}"
    rounded: "{rounded.pill}"
    padding: "0 8px"
  tool-selected:
    backgroundColor: "{colors.default}"
    textColor: "{colors.accent}"
    rounded: "{rounded.pill}"
  caption:
    backgroundColor: "{colors.hs-caption-bg}"
    textColor: "{colors.hs-viewer-fg}"
    typography: "{typography.body}"
    rounded: "{rounded.content}"
    padding: "12px 20px"
  dropzone:
    backgroundColor: "{colors.default}"
    rounded: "{rounded.content}"
    height: "200px"
---

# Design System: Színhang

## Overview

**Creative North Star: "A megszólaló kép"**

A felület csendes keret, a kép és a hang a főszereplő. A HeroUI v3 alapkomponensei adják a viselkedést és a formát. A Színhang arculata csak finom eltéréseket tesz rá: türkiz fő szín, mentás oldalháttér, menta-türkiz semleges tónusok a szürke helyett. Minden eltérés mérve van (WCAG 2.2 AA), a mért arány a `src/styles/tokens.css`-ben áll a token mellett.

Két közönség, két hangulat. A gyerek oldal szellős, nagy kártyás galéria, majd sötét, teljes képernyős képnézet, ahol semmi nem vonja el a figyelmet a képről. A pedagógus oldal fehér munkafelület mentás alapon, sűrűbb panelekkel a szerkesztőben. A díszítés helyett a rend számít: kevés választás, ismerős minták, minden érték tokenből.

A v2 finomítás, nem új arculat. A forrás sorrendben: `docs/dontesnaplo.md` (a napló az érvényes), `src/styles/tokens.css`, `src/index.css`, a HeroUI v3 alapértékei.

**Key Characteristics:**
- HeroUI v3 alapkinézet, felülírás csak mért token-eltéréssel.
- Türkiz fő szín, menta háttér, fehér felületek, szürke sehol.
- Pill alakú vezérlők, 12 px-es tárolók, közös középpontú ívek.
- 2 px fő színű keret ott, ahol egy elemnek keret kell.
- Egy nézetben egy kitöltött fő gomb.
- Legkisebb szöveg 15 px, a gyengénlátók miatt.

## Colors

A színek a HeroUI v3 tokenneveit követik. Egyetlen hangsúlyos szín (`accent`, türkiz), menta-türkiz semleges tónusokon, `surface` (fehér) felületekkel. A logó három hullámszíne csak a jelben él.

### Primary
- **`accent`** (#0b7366): fő gomb, kiválasztott címke és szűrő, másodlagos gomb kerete és felirata, fókuszgyűrű, az Első lépések kiemelése, a kártyák 2 px-es kerete. Fehér felirat rajta 5,74:1, `accent-hover` állapotban 4,70:1. `background`-on 5,31:1, `default`-on 5,04:1.
- **`accent-soft`** (az `accent` 15%-a): a másodlagos gomb és az oldalsáv menüjének rámutatása, a kiemelő címke (pl. „Első lépések”) alapja. Rajta a felirat `accent-soft-foreground`.

### Neutral
- **`background`** (#eff8f5): az oldal alapja mindkét oldalon (a képnézet kivételével).
- **`surface`** (#ffffff): kártya, panel, eszköztár, a pedagógus tartalomfelülete.
- **`default`** (#e6f3ef, a `surface-tertiary` is ez): a HeroUI szürke elemei helyett. Fülek sávja, kiválasztott eszköz, feltöltő mező, kártyakép alapja. Rajta a `muted` szöveg 5,22:1, a `field-border` 3,35:1.
- **`default-hover`**, **`surface-hover`**: a `default` és a `surface` rámutatása, `accent` felé tolva. Az `accent` felirat rajtuk 4,53:1 és 5,29:1.
- **`surface-secondary`** (#f1f8f6).
- **`foreground`** (#18181b): a szöveg színe, a HeroUI alapja.
- **`muted`** (#4f6b65): kiegészítő szöveg, meta, segítő szöveg. `surface`-en 5,80:1, `background`-on 5,36:1, `default`-on 5,09:1.
- **`border`** (#cfe5df) és **`separator`** (#d9ece7): csak szerkezeti elválasztás (panel széle, fejléc alja, lábléc).
- **`field-border`** (#6f948b, 1 px): mező, rádiógomb, jelölőnégyzet. `surface`-en 3,34:1, `background`-on 3,09:1. Rámutatáskor és fókuszkor `accent` felé tolva.

### Status
- **`danger`** (#c01a1f): hiba, törlés. `surface`-en és `danger-soft`-on is 4,5:1 fölött.
- **`warning`** (#f5a524, HeroUI alap): figyelmeztető chip (pl. hiányzó hang), csak soft változatban.

### Brand (saját tokenek, nem HeroUI)
- **`brand-coral`** (#ff6b57), **`brand-sun`** (#ffc23d), **`brand-sky`** (#7cc8ff): a logó hanghullámának átmenete az `accent` négyzetben. Szöveg soha nem kerül rájuk.

### Képnézet (saját tokenek, nem HeroUI)
- **`hs-viewer-bg`** (#0b0b0c) és **`hs-viewer-fg`** (#fafafa): a gyerek képnézete sötét, hogy a kép legyen a lényeg.
- **`hs-caption-bg`** (`rgb(9 9 11 / 0.82)`): a hangmező felirata a kép alatt.

### Hangmező-színek (saját tokenek, nem HeroUI)
- **`field-color-1`** … **`field-color-8`** (borostyán, kék, pink, zöld, lila, türkiz, narancs, piros): a hangmezők a szerkesztőben, a lista sorrendjében. A rajzon egyenletes alap (40%, kijelölve 55%) és rajta lágy szélű réteg (55%, kijelölve 75%), körvonal nélkül.

### Named Rules
**The No Grey Rule.** Semleges szürke nincs. A HeroUI szürkéi menta-türkiz tokenekre vannak cserélve, új elemnél is ezeket használd.

**The Measured Color Rule.** Új szín csak a `tokens.css`-be kerülhet, mért kontraszttal a token mellett (szöveg 4,5:1, UI és keret 3:1).

**The Surface Layer Rule.** `default` színű elem csak `surface`-en áll. `background`-on a másodlagos gomb fehér alapot kap, vagy fehér sáv veszi körül.

## Typography

**Body Font:** Source Sans 3 Variable (saját tárhelyről, `@fontsource-variable/source-sans-3`), tartalék: system-ui, -apple-system, Segoe UI, sans-serif.
**Display Font:** ugyanaz. A címek is Source Sans 3.

**Character:** Teljes magyar ékezetkészlet (ő, ű), gyengénlátó-barát szövegtörzs, mégis van karaktere. Egy család, a hierarchiát a méret és a vastagság adja.

### Hierarchy
A CSS a szerepekre hivatkozik (`--type-*`), nem a méretekre. Hat fokozat: 15 / 17 / 19 / 24 / 30 / 38 px.
- **Display** (700, 38 px, 1.15, `--type-display`): csak a galéria nyitócíme.
- **Title** (700, 30 px, 1.3, `--type-title`): oldalcím (h1), belépő kártya címe, a galéria címe keskeny kijelzőn.
- **Heading** (700, 24 px, `--type-heading`): panel részletcíme, Első lépések címe.
- **Section** (600, 19 px, 1.3, `--type-section`): szakaszcím az oldalon (h2), kártyacím, ablakcím.
- **Panel** (600, 17 px, `--type-panel`): panel- és kártyaszakasz címe.
- **Body** (400, 17 px, 1.5, `--text-base`): szövegtörzs, a HeroUI alapmérete is.
- **Small** (400, 15 px, `--text-sm`): kiegészítő szöveg, meta, segítő szöveg. A HeroUI legkisebb szövege is ez (`--text-xs` = `--text-sm`).
- **Label** (500, 15 px): gombfelirat (HeroUI alap). A nagy gomb felirata 17 px.

### Named Rules
**The 15 Pixel Floor Rule.** 15 px alatti szöveg nincs, a HeroUI komponensekben sem.

**The Role Not Size Rule.** Méret helyett szerepet adj meg (`--type-section`, nem `--text-lg`).

## Layout

Mobilról felfelé épül. A térköz kizárólag a skálából jön (`--space-*`: 2, 4, 8, 12, 16, 20, 24, 32, 40, 48, 64 px). Más érték nincs.

- **Gyerek oldal** (galéria, Súgó): középre zárt tartalom, legfeljebb 1180 px (`--content-max`). Oldalmargó gépen 64 px, tableten (721–1279 px) 32 px, telefonon 16 px. Kártyarács automatikus oszlopokkal: legkisebb kártya 300 px, tableten 240 px, rés 24 px.
- **Pedagógus oldal**: bal oldalsáv (264 px) és fehér, 12 px-es ívű tartalomfelület mentás alapon, 48 px belső margóval, szakaszok között 48 px. Telefonon logó és „Menü” gomb egy sorban.
- **Belépési oldalak**: középre zárt, 420 px széles kártya, 32 px belső margóval.
- **Szerkesztő**: teljes munkaterület, 64 px-es fejléc, jobb oldali panel (384 px, 900 px alatt 344 px), szélhez tapadva. 1280 px alatt az Első lépések a rajzterület fölé kerül. 720 px alatt a szerkesztő nem használható, üzenet jelzi.
- **Képnézet**: teljes képernyő, sötét háttér, a felirat a kép alatt.
- **Ritmus**: kártya belső margó 16, mezők között 24, címke és mező 8, rácsok 24, szakaszok között 48–64 px.
- Minden képernyő négy szélességben ellenőrizve: 1440, 1024, 768, 390 px.

### Named Rules
**The Stable Layout Rule.** Ami átmenetileg nem használható, az letiltva látszik a helyén, mellette rövid ok. Nem tűnik el, semmi nem ugrik el.

## Elevation & Depth

A mélységet főleg a tónus adja: menta háttér, rajta fehér felület, azon halványmenta elem. Árnyék csak a HeroUI alapértékeiből jön, saját árnyék nincs.

### Shadow Vocabulary
- **Felület** (`--surface-shadow`: `0 2px 4px 0 rgba(0,0,0,0.04), 0 1px 2px 0 rgba(0,0,0,0.06), 0 0 1px 0 rgba(0,0,0,0.06)`): a HeroUI kártya nyugalmi árnyéka.
- **Lebegő** (`--overlay-shadow`: `0 2px 8px 0 rgba(0,0,0,0.06), 0 -6px 12px 0 rgba(0,0,0,0.03), 0 14px 28px 0 rgba(0,0,0,0.08)`): a galéria- és projektkártya rámutatáskor, valamint felugró elemek.

### Named Rules
**The Tone Before Shadow Rule.** Elválasztás először kitöltéssel (menta, fehér, halványmenta). Új árnyékot ne vezess be, a HeroUI-é marad.

## Shapes

Két forma: a kattintható elem pill, a tartalmat foglaló elem enyhén ívelt.

- **Pill** (999 px, `--radius-pill`): gombok, címkék, chipek, fülek és a fülsáv, szegmentált választók, csúszka, haladásjelző, az eszköztár sávja, a logó fókuszterülete. A rádiógomb mindig kör.
- **Tárolók** (12 px, `--radius-content` = `--radius` × 3): kártya, ablak, a pedagógus tartalomfelülete, rajzterület, feltöltő mező, felirat. A HeroUI ezt a 4 px-es `--radius`-ból számolja.
- **Mezők** (8 px, `--field-radius`): szövegmező, szövegterület.
- **Színjelölés** (3 px, `--radius-swatch`): csak a hangmező 12 px-es színjelölése enyhén lekerekített.
- **Logó**: türkiz, 12-es ívű négyzet (40-es nézetben) egy hanghullámmal. Favicon méretben is egy erős forma.
- **Kártyakép**: 4:3, szélétől szélig ér, felül a kártya íve, alul egyenes vágás. A műalkotás egészben látszik (`contain`), mellette a kép saját színei elmosva.
- **Közös középpontú ívek**: belső ív = külső ív mínusz a rés (`--radius-inset-4`, `--radius-inset-3`). Ha a rés eléri a külső ívet, a belső elem önálló, `--radius-content`.
- **Keret**: ha egy elemnek keret kell, az 2 px fő szín (`--border-strong`, `--accent`). Feltöltő vagy hozzáadó mező: 2 px szaggatott fő szín. Mezőkeret 1 px `--field-border`. Szerkezeti vonal 1 px `--border`.

### Named Rules
**The Concentric Rule.** Egymásba ágyazott ívek közös középpontúak. A belső ív sosem nagyobb a külsőnél.

**The Strong Frame Rule.** Vékony szürke keret elemen soha. Keret csak 2 px fő színű lehet, mint a másodlagos gombé.

## Components

A saját elemek is HeroUI komponensek (Card, ListBox, Chip, Tag, Avatar, Toolbar, EmptyState, Alert, Modal), így a rámutatás, lenyomás és fókusz mindenhol egységes. Új HeroUI komponens CSS-ét az `src/index.css` elején fel kell venni.

### Buttons
- **Character:** határozott, kerek, ismerős.
- **Shape:** pill (999 px).
- **Primary** (`variant="primary"`): tömör türkiz, fehér felirat, 36 px magas (telefonon 40), 16 px oldalmargó. Egy nézetben egy.
- **Outline** (`variant="outline"`, a másodlagos gomb): átlátszó, 2 px türkiz keret, türkiz felirat. Rámutatáskor halvány türkiz kitöltés. Mentás alapon (oldalsáv, nyilvános fejléc) fehér alapot kap.
- **Secondary** (`variant="secondary"`): csak a sötét képnézetben, halványmenta kitöltéssel.
- **Ghost**: keret és kitöltés nélkül, navigációhoz és menühöz. Az oldalsávon a rámutatás halvány türkiz.
- **Danger / danger-soft**: törlés, a megerősítő ablakban.
- **Méret:** md az alap mindenhol (fejléc, oldal, kártya, lista, ablak). sm (32 px, 12 px margó) csak a szerkesztő paneljein és mezőn belül (jelszó megjelenítése). lg (40 px, 17 px felirat) csak a belépési oldalak teljes szélességű küldés gombja.
- **Gombnak látszó link:** `ButtonLink` (`buttonVariants`). Szöveges link: HeroUI `Link`.
- **Focus:** a HeroUI gyűrűje, 2 px türkiz, 2 px réssel, azonnal megjelenik.
- **Disabled:** HeroUI `isDisabled` (50% átlátszóság), mellette rövid ok.

### Chips and Tags
- **Szűrő és kiválasztott címke:** keret nélkül, mentás háttéren fehér. A kiválasztott tömör türkiz, fehér felirattal (a halvány kiválasztás gyenge jelzés volt).
- **Állapotchip** (`variant="soft"`): halvány türkiz (kiemelés, pl. „Első lépések”), halvány sárga (hiány), halvány zöld (elfogadva). 15 px felirat.
- **Belső margó:** kicsi 8 px, közepes 12 px.

### Cards / Containers
- **Corner Style:** 12 px.
- **Background:** fehér.
- **Shadow Strategy:** HeroUI felületárnyék, a kattintható kártya rámutatáskor lebegő árnyék, lenyomáskor 0,98-ra kicsinyül.
- **Border:** a pedagógus oldal fehér felületén 2 px türkiz keret. A képes kártyán (Projektjeim, Admin) nincs keret, ott a kép választ el.
- **Internal Padding:** 16 px (belépő kártya 32 px).
- **Galériakártya:** az egész kártya egy link, más művelet nincs rajta. Cím `--type-section` félkövéren, alatta meta 15 px halvány szöveggel.

### Inputs / Fields
- **Style:** fehér kitöltés, 1 px türkizes mezőkeret (#6f948b), 8 px ív, 8 × 12 px belső margó.
- **Focus:** a keret türkiz lesz, plusz a HeroUI fókuszgyűrűje.
- **Error / Disabled:** `--danger` hibaüzenet 15 px-en. Letiltva 50% átlátszóság.

### Navigation
- **Nyilvános fejléc:** logó balra, jobbra Súgó (ghost) és „Pedagógusoknak” (outline). Telefonon egy sor.
- **Pedagógus oldalsáv:** ghost menüpontok, halvány türkiz rámutatás, az aktuális oldal fehér, türkiz felirattal. Telefonon „Menü” gomb nyitja, oldalváltáskor becsukódik.
- **Fülek:** HeroUI Tabs, pill sávval, a nem kiválasztott felirat sötét.
- **Szerkesztő fejléc:** „← Projektjeim” gomb, elválasztó, a projekt címe félkövéren, fölötte kicsi „Projekt” címke. Jobbra „Automatikusan mentve”.

### Signature: Képnézet
Sötét, teljes képernyős felület. A hangmezők SVG `polygon role="img"` elemek, a fókusz indítja a hangot, az üres rész nem fókuszálható. A „Vissza” gomb az első elem, `secondary`. A felirat 82%-os fekete alapon, a kép alatt, 12 px ívvel.

### Signature: Rajzterület és eszköztár
A kép 50%-ra halványítva fehér alapon (`--editor-image-opacity`), hogy a hangmezők kiváljanak (a képnézetben teljes erővel). Az eszköztár egy fehér pill sáv. Benne az eszközök pill gombok, a kiválasztott halványmenta kitöltésű, türkiz felirattal. Csak egész csoportonként törik. A fókusz a rajzterületen belül, a kép fölött látszik.

### Signature: Feltöltő mező
200 px magas, halványmenta, 2 px szaggatott türkiz keret, 12 px ív. Ráhúzáskor a keret sötétedik. Előnézete közös középpontú ívvel.

### Signature: Logó
`LogoMark`: türkiz lekerekített négyzet, benne korall–napsárga–égkék hanghullám, a szélek felé elhalkulva. 40 px a fejlécben, `public/favicon.svg` a böngészőfülön.

## Do's and Don'ts

### Do:
- **Do** használd a HeroUI komponenst alapértelmezett kinézettel, ahol van ilyen.
- **Do** minden értéket tokenből vegyél (`--space-*`, `--type-*`, `--radius-*`, `--icon-sm|md|lg`). Ikon csak `size="sm" | "md" | "lg"`.
- **Do** egy kitöltött fő gombot tegyél egy nézetbe, a többi `outline`.
- **Do** a sötét képnézetben `secondary` gombot használj.
- **Do** az átmenetileg nem használható elemet letiltva hagyd a helyén, rövid okkal.
- **Do** mérd meg minden új szín kontrasztját, és írd a token mellé.
- **Do** tartsd a belső ívet közös középpontúnak (belső = külső mínusz rés).

### Don't:
- **Don't** használj semleges szürkét. Menta-türkiz tokenek vannak helyette.
- **Don't** tegyél vékony szürke keretet elemre. Keret csak 2 px fő szín.
- **Don't** írd felül a HeroUI komponens színét, méretét, ívét, árnyékát vagy állapotait.
- **Don't** használj 15 px-nél kisebb szöveget.
- **Don't** használj skálán kívüli térközt (6, 10, 14 px stb.).
- **Don't** használj sm gombot a szerkesztő panelein kívül, vagy lg gombot a belépési oldalak küldés gombján kívül.
- **Don't** tegyél szöveget a `--brand-*` színekre.
- **Don't** tegyél körvonalat a hangmezőkre a rajzon.

## Open Discrepancies

A napló az érvényes. Ezek eldöntésre várnak, ez a fájl nem választ közöttük.

1. **Kártya íve.** A napló (Vizuális rendszer, Egymásba ágyazott lekerekítés) 24 px-es kártyaívet ír, és erre épít 16 és 12 px-es belső margójú `--radius-inset-*` tokeneket. A napló Lekerekítés pontja és a kód 12 px-et ad (`src/styles/tokens.css:90` `--radius: 4px`, HeroUI kártya = `--radius` × 3). Így a `--radius-inset-4` és `--radius-inset-3` mindkettő 2 px-re fut ki (`src/styles/tokens.css:101-102`). Napló: `docs/dontesnaplo.md:26` és `:19`.
2. **Vékony keret elemen.** Az Első lépések lépésszámának köre 1 px `--muted` keretet kap (`src/index.css:1883`, `.onboarding-num`), a „vékony keret elemen soha” szabály ellen.
3. **Képnézet színei.** A `--hs-viewer-bg` (#0b0b0c, `src/styles/tokens.css:54`), `--hs-viewer-fg` (#fafafa) és a felirat háttere semleges, nem menta-türkiz. A „szürke nincs” szabály kifejezetten csak a HeroUI szürkéire szól, a képnézetről a napló nem mond semmit.
4. **Elavult szöveg a naplóban.** A Vizuális rendszer egyes régebbi pontjai még állnak, bár későbbi döntés felülírta őket: „A logó jele fekete marad”, „a HeroUI kékje”, mezőkeret `#828289`, „Flat: nincs árnyék”, fekete fő gomb, kiválasztott címke „2 px fekete keret”, kiválasztott eszköz „tömör fő színnel”, kártyakép „szürke háttér”. A kód a későbbi döntéseket követi (`docs/dontesnaplo.md:17, 23, 25, 31, 33, 36, 37, 46`).
5. **Elavult megjegyzés a kódban.** A `src/styles/tokens.css:8` még „kék” fő színről szól, és a `:89` „fül 10 px” megjegyzése sem igaz: a fülek pillek (`src/index.css`).
