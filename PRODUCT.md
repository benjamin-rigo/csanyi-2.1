# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Két egyenrangú közönség, mindkettő sikere egyformán számít:

- **Gyerekek** (vak, gyengénlátó és látó): egy képet fedeznek fel a hangjain keresztül. Táblagépen érintéssel (gyakran VoiceOverrel vagy TalkBackkel), asztali gépen egérrel vagy billentyűzettel. Iskolában vagy otthon, általában egy pedagógus vagy szülő segítségével indulnak.
- **Pedagógusok**: egy képhez hangmezőket rajzolnak, hangokat és leírást adnak, majd megosztják vagy a galériába teszik. Meghívásos fiókkal, főleg asztali gépen vagy iPaden.

Másodlagos: a Csányi Alapítvány adminjai (fiókok, hozzáférési kérések, a galéria moderálása).

## Product Purpose

A Színhang hozzáférhetővé teszi a képeket azoknak a gyerekeknek, akik nem vagy alig látják őket. A pedagógus a kép részeit hangokkal szólaltatja meg, a gyerek pedig maga járja be a képet. Siker: a gyerek önállóan felfedezi, mi hol van a képen, és élményként éli meg; a pedagógus pedig gyorsan, segítség nélkül elkészít egy ilyen képet.

## Positioning

- **Felolvasóval is ugyanúgy felfedezhető:** vak gyerek felolvasóval, érintéssel vagy billentyűzettel ugyanúgy bejárja a képet, mint egy látó.
- **A pedagógus készíti:** bármelyik pedagógus percek alatt hangmezőket rajzol és hangokat ad egy képhez, saját felvett hanggal is.
- **A hang maga a jelentés:** nem leírást olvas fel, hanem a kép részei megszólalnak (a név is erre utal: szín és hang összecserélése).

## Operating Context

- Gyerek oldal (2.1): főoldal témákkal → teljes képernyős lapozó. A hang Web Audio API-val szól; a „Felfedezés indítása” gomb vagy az első érintés oldja fel. A felolvasós viselkedés (Kép infó, indító hangjel, hangmezők, emlékeztető, kilépés) a döntésnaplóban rögzített, attól eltérni nem lehet.
- Pedagógus oldal: belépés (meghívásos, hozzáférés kérhető) → Projektjeim → Szerkesztő (Hangok, Projekt, Megosztás fül; ecset, radír, pontok, nagyítás, visszavonás) → megosztás linkkel vagy galériába tétel. Első lépések (2.1, bevezetés alatt): vezetett túra az első saját projektnél a Megosztásig, utána buboréksúgós kiemelések.
- Admin: Fiókok és Galéria fül.

## Core Problem (open, decides everything else)

A galériába került képet a vak vagy gyengénlátó gyereknek **önállóan meg kell találnia, el kell indítania, és hallania kell a hangjait**. Ez a termék lényege; minden más javítás ennek alárendelt.

A gond: **képernyőolvasóval (asztali gépen NVDA, JAWS vagy VoiceOver; iPaden VoiceOver)** a gyerek a képet megnyitja, a felolvasó felolvassa a hangmezők szövegét, de **a hangmezőhöz rendelt hang nem hallatszik**, vagy a beszéd elnyomja. Okai:

- Asztali felolvasó olvasó (böngésző) módban a nyilakkal a saját virtuális kurzorát mozgatja; az oldal fókusza általában nem mozdul, ezért a fókuszra induló hang el sem indul.
- Tabbal a fókusz mozdul, de a felolvasó ugyanabban a pillanatban kezdi mondani a hangmező teljes leírását, ami rábeszél a hangra.
- iPaden a VoiceOver nem engedi át az érintést az oldalnak (`role="application"` nem működik, napló: Visszavont döntések), ezért most az üdvözlés a felolvasó kikapcsolását javasolja, ami után a gyerek nem tud kilépni.

Siker: a felolvasót használó gyerek a galériában megtalálja a kívánt képet, megnyitja, és minden hangmezőnél **előbb vagy tisztán elkülönítve hallja a hozzá rendelt hangot**, mint a beszédet; a felolvasót nem kell kikapcsolnia. A megoldásnak asztali gépen és iPaden is működnie kell, a látó és gyengénlátó gyerek érintéses vagy egeres simogatása nem romolhat.

## Experience Structure (eldöntve 2026-12-01, részletek a döntésnaplóban)

- **A hangkép az élmény, a beszéd csak kérésre.** Felfedezés közben a felolvasó hallgat; a leírás a „Mi ez?” kérésre szól.
- **Kezdőoldal = témák** (néhány nagy elem, a képek számával). Gyakorló kép most nincs; az eszközös teszt után újra döntünk.
- **Egy téma = lapozó:** a képek egyenként, teljes képernyőn jönnek („2. kép a 4-ből”), a téma első képénél a Kép infó nyílik, a hang a „Felfedezés indítása” gombbal vagy az első érintéssel indul. Gépen nyilakkal (virtuális ujj) és Tabbal felfedez, K/E lapoz, I = Kép infó, S = súgó, L = Leírások, Esc = vissza. Gépi beszéd nincs. iPaden ujjal felfedez (felolvasó kikapcsolva a gyorsgombbal), lapozás nagy gombokkal alul vagy kétujjas húzással.
- Minden bemondás: hol vagyok, mi ez, mit csináljak, hogyan tovább vagy át.

## Capabilities and Constraints

- Web, natív burok nélkül. Táblagép (érintés) és asztali gép (egér, billentyűzet) egyenrangú. A szerkesztő telefonon nem használható (üzenet jelzi).
- Stack: React 19, Vite, TypeScript, shadcn/ui (aria-nova, React Aria), Tailwind 4, Supabase ingyenes csomag (saját 2.1 projekt). GitHub Pages.
- Csak ingyenes megoldások: fizetős API vagy havidíjas szolgáltatás nem.
- Semmi nincs beégetve: szövegek `src/content/hu.json`, beállítások `public/data/config.json`, tokenek `src/styles/tokens.css`.
- A jóváhagyott döntések forrása `docs/dontesnaplo.md`; ha egy javaslat eltér tőle, a napló az érvényes, és rá kell kérdezni.
- Terminológia: a kép hangos területe a felületen „hangmező” (nem „zóna”). A projekt átadás előtt áll a Csányi Alapítványnak.

## Brand Commitments

- **A név fix: Színhang** (a szín és a hang összecserélése). Minden más nyitott.
- **A vizuális világ cserélhető** (2026-11-23): új arculat jöhet, a mostani kinézet (a 2.0 türkiz-mentája, most gyári shadcn; az új arculat a `DESIGN.md`-ben, a design-körben) csak kiindulópont és bizonyíték, nem kötelező. A logó is újragondolható.
- **A komponenskönyvtár cserélhető**, ha jobb van: a 2.1-ben a shadcn/ui aria-nova (React Aria) az alap, a HeroUI kikerült (2026-12-01). Csere csak legalább ugyanolyan kipróbált akadálymentességgel (billentyűzet, felolvasó, fókuszkezelés).
- **Az arculatnak meg kell mutatnia, hogy ez látássérülteknek készült, és mégis szép, bárki számára egyértelmű.** Nem címkézéssel (nincs „vakoknak” felirat, nincs Braille-díszítés), hanem a felépítésével: nagy betű, erős kontraszt, kevés elem, nagy célterületek, jól látható fókusz. A galérián nincs automatikus hang.
- Szövegezés: magyar, tegező, egy gondolat egy mondat, cselekvő igék, gondolatjel nélkül. A gyereknek szóló szövegek a `docs/gyerek-felolvaso-journey.md` szókincsét követik.

## Evidence on Hand

- Kezdő projektek képei és hangjai: `public/media`, `public/sounds`. A mintakép (Reich Károly, „A macskának négy a lába”) jogai nem tisztázottak.
- Képernyőtervek: `docs/design/`. Súgó szövege: `hu.json` `help`.
- Nincs felhasználói visszajelzés, ajánlás vagy statisztika; ilyet kitalálni nem szabad.

## Product Principles

1. A gyerek önállósága az első: amit egy látó gyerek lát, azt egy vak gyerek hallja, ugyanolyan teljesen.
2. A pedagógus ideje drága: minden lépés legyen rövid, és magától értetődő segítség nélkül is.
3. Csak az, ami kell: kevés választás, ismerős minták, semmi díszítés a tartalom rovására.
4. Akadálymentesség nem utólagos réteg: minden képernyő felolvasóval, billentyűzettel és érintéssel is teljes.

## Accessibility & Inclusion

- Cél: WCAG 2.2 AA. Minden képernyő axe-ellenőrzéssel, billentyűzettel és négy szélességben (1440, 1024, 768, 390) ellenőrizve (`e2e/`).
- Gyengénlátók: a legkisebb szöveg 15 px; minden színpár mérve (szöveg 4,5:1, UI 3:1).
- A hangmezők SVG `polygon role="img"` elemek, a fókusz indítja a hangot; az üres rész nem fókuszálható és néma.
