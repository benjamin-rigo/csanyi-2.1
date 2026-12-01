# A gyerek útja felolvasóval: forgatókönyv (részben jóváhagyva)

> **Jóváhagyva 2026-12-01** (`docs/dontesi-lista-2.1.md` 1–9. és 16. pont, átvezetve a döntésnaplóba): témák és lapozó, indítás gombbal vagy első érintéssel, Kép infó csak a téma első képénél, billentyűzet és gyorsbillentyűk, kilépés a témákhoz. **Nem jóváhagyott:** a gyakorló kép (1.2, 2.1) most nincs, az eszközös teszt után újra; a gépi felolvasás (4.) elvetve, gépi beszéd nincs. Eltérés esetén a napló az érvényes.

Ez a dokumentum szó szerint leírja, mit hall és mit csinál a vak vagy gyengénlátó, felolvasót használó gyerek a Színhangban, az első megérkezéstől a visszatérésig. Még nem döntés: a jóváhagyott részek kerülnek át a döntésnaplóba (`docs/dontesnaplo.md`), a szövegek a `src/content/hu.json`-ba.

Jelölés:
- **Hallod:** amit a gyerek hall (a saját felolvasója, felvett hang vagy gépi hang).
- **Te:** amit a gyerek csinál.
- **Történik:** amit az oldal csinál.

## Kinek írjuk

Bence 8 éves, születése óta vak. Otthon és az iskolában Windows gépen NVDA-val használja a számítógépet. Ismeri a Tabot, a nyilakat, az Entert és az Esc-et, és tudja, hogy a felolvasó bármikor elhallgat, ha megnyom egy gombot. Lili 10 éves, gyengénlátó, iPadet használ, néha VoiceOverrel. Egyikük sem tudja, mi az a Színhang.

Mindkettőjüknek minden pillanatban tudnia kell:
1. **Hol vagyok?** (melyik oldalon, a Színhangon belül)
2. **Mi szól itt?** (mit lehet itt csinálni)
3. **Mit csináljak most?** (egy dolog, a gombbal vagy mozdulattal együtt)
4. **Hogyan megyek tovább, vagy hogyan ugrom át, ha már ismerem?**

## Szövegezési szabályok

- **Az első mondat mindig a lényeg.** Aki már ismeri, a felolvasót egy gombnyomással elhallgattatja, és nem veszít semmit. A második mondattól jönnek a részletek.
- **Egy üzenetben egy teendő**, a gombbal vagy mozdulattal együtt.
- **Tegezve**, rövid mondatokban, gyereknyelven. Szakszó nincs: nincs „hangmező”, „link”, „fókusz”, „felület”. A szerepet („gomb”, „link”) a felolvasó magától hozzáteszi, mi nem mondjuk.
- **Első és visszatérő alkalom.** Első alkalommal teljes mondatok, utána rövidek. A gép megjegyzi, hogy a gyerek már átment a gyakorlón.
- **Mindenhol ugyanazok a szavak:**

| Fogalom | Mindig így mondjuk | Soha így |
|---|---|---|
| egy galériabeli kép | kép | alkotás, projekt, mű |
| a hangos terület | hang („megtaláltál egy hangot”) | hangmező, zóna, terület |
| a végig szóló hang | a kép háttérhangja | zene, alapzaj |
| a gyakorló | gyakorló kép | bemutató, oktatóanyag |
| egy képcsoport | téma („Állatok, 4 kép”) | kategória, album, gyűjtemény |
| lapozás | következő kép, előző kép | lapozás, görgetés, swipe |
| a mozgás a képen (gép) | mozogj a képen a nyilakkal | navigálj, léptesd a kurzort |
| a mozgás a képen (érintés) | húzd lassan az ujjad a képen | simogasd, fedezd fel |
| egy hang leírásának kérése | Mi szól itt? (Enter / dupla koppintás) | leírás, részletek, Mi ez? |
| a kép adatainak újrahallgatása | Kép infó (I betű / Kép infó gomb) | adatlap, részletek |
| a súgó | súgó (S betű / hosszú érintés) | segítség, help |
| kilépés | vissza a témákhoz (Esc / Vissza gomb) | bezárás, kilépés az alkalmazásból |

## Gombok egy helyen

| Hol | Gép | iPad, felolvasó nélkül | iPad, felolvasóval |
|---|---|---|---|
| Galéria | a felolvasó megszokott gombjai | érintés | húzás, dupla koppintás |
| Képen: mozogni | nyilak | húzd az ujjad | húzással hangról hangra |
| Képen: következő hang | Tab | | húzás |
| Képen: Mi szól itt? | Enter | dupla koppintás | dupla koppintás |
| Képen: súgó | S betű | hosszú érintés | |
| Képen: kép infó | I betű | Kép infó gomb | Kép infó gomb |
| Következő / előző kép | K / E betű | nagy gomb alul, vagy kétujjas húzás | „Következő kép” gomb |
| Vissza a témákhoz | Esc | Vissza gomb, bal fent | kétujjas Z |

---

## 1. Asztali gép (Bence, NVDA)

### 1.1 Első megérkezés: a témák

A galéria kezdőoldala nem képrács, hanem néhány téma. Egy téma elindításával a képek egymás után, egyenként jönnek, mint egy lapozható sorozat.

**Történik:** megnyílik a Színhang. A böngésző fülének címe: „Színhang”.

**Hallod:** „Színhang. Címsor, 1. szint: Színhang.”
**Hallod:** „Itt képeket fedezhetsz fel a hangjaikkal. Válassz egy témát, és a képek egymás után jönnek.”

Első alkalommal a következő elem a gyakorló kép:

**Hallod:** „Új vagy itt? Próbáld ki először a gyakorló képet. Két perc alatt megtanulod, hogyan működik.”
**Hallod:** „Gyakorló kép, link.”

Utána a témák, egy listában:

**Hallod:** „Címsor, 2. szint: Témák. Lista, 4 elem.”
**Hallod:** „Minden kép, 12 kép, link.” … „Állatok, 4 kép, link.” … „Híres képek, 5 kép, link.”

**Te:** Entert nyomsz a „Gyakorló kép” linken (→ 1.2), vagy egy témán (→ 1.3).

### 1.2 A gyakorló kép

**Történik:** megnyílik a gyakorló kép. A fül címe: „Gyakorló kép, Színhang”.

**Hallod:** „Gyakorló kép: Tengerpart. Itt megtanulod, hogyan fedezheted fel a képeket. Hét rövid lépés. Ha bármikor elakadsz, nyomd meg az S betűt, és újra elmondom, mit kell csinálnod. Ha nem kéred, nyomd meg az Esc-et, és visszamész a témákhoz.”

Minden lépés így indul: „[N]. lépés a 7-ből.” Továbblépni csak úgy lehet, ha megcsinálod, amit kér. Utána egy rövid, vidám hang és dicséret jön.

| Lépés | Hallod | Te | Utána hallod |
|---|---|---|---|
| 1 | „1. lépés a 7-ből. Nyomj meg egy gombot, és elindul a kép.” | bármelyik gomb | (indító hangjel, beúszik a tenger zúgása) „Hallod? Ez a kép háttérhangja. Végig szól, amíg a képen vagy.” |
| 2 | „2. lépés. Mozogj a képen a nyilakkal. Próbáld a jobbra nyilat, többször egymás után.” | nyilak | (a hullámok hangja erősödik) „Megtaláltál egy hangot! Ha továbbmész, elhalkul.” |
| 3 | „3. lépés. Keress még egy hangot a nyilakkal.” | nyilak | (sirály) „Ügyes! Ez a kép második hangja.” |
| 4 | „4. lépés. Ha tudni szeretnéd, mi szól, nyomd meg az Entert.” | Enter | (leíró hang) „Egy sirály köröz a hajó fölött.” |
| 5 | „5. lépés. Ha gyorsan a következő hangra ugranál, nyomd meg a Tabot.” | Tab | (hajókürt) „Így ugrálhatsz a hangok között.” |
| 6 | „6. lépés. Ha elfelejted, melyik gomb mire jó, nyomd meg az S betűt.” | S | (a súgó, lásd 1.6) |
| 7 | „7. lépés. A következő képre a K betűvel lapozol, vissza a témákhoz az Esc gombbal mész. Nyomd meg az Esc-et!” | Esc | „Ügyes vagy! Most már bármelyik témát elindíthatod.” |

**Történik:** vissza a témákhoz, a fókusz az első témára kerül, a gép megjegyzi, hogy a gyakorló kész.

Ha a gyerek közben Esc-et nyom, egyszerűen visszamegy a témákhoz. Nem jegyezzük meg, hogy kész, így következő alkalommal is felajánljuk.

### 1.3 Egy téma elindítása: a lapozó

**Te:** Entert nyomsz az „Állatok, 4 kép” linken.
**Történik:** megnyílik a lapozó az első képpel. A fül címe: „Állatok, 1/4: A macskának négy a lába, Színhang”. A felolvasó fókusz módba vált (felfedező mód), és ettől kezdve nem beszél magától.

Első alkalommal (a gyakorló után):

**Hallod:** „Állatok, 1. kép a 4-ből. A macskának négy a lába, Reich Károly képe. Egy macska áll a háztetőn. Mozogj a nyilakkal, és szól a kép. K: következő kép. S: súgó. Esc: vissza a témákhoz.”

Visszatérő alkalommal:

**Hallod:** „Állatok, 1. kép a 4-ből. A macskának négy a lába. Egy macska áll a háztetőn.”

Ha a gyerek egy pedagógus által küldött linkről jött, a lapozó annál a képnél nyílik, a témáján belül:

**Hallod:** „Állatok, 3. kép a 4-ből. A macskának négy a lába. Ha még nem jártál itt, nyomd meg az S betűt, és elmondom, hogyan működik.”

### 1.4 Lapozás a képek között

**Te:** K.
**Történik:** a háttérhang elhalkul, jön a következő kép.
**Hallod:** „2. kép a 4-ből. Hajnali erdő, Kiss Anna képe. Madarak ébrednek a fák között.”

**Te:** E.
**Hallod:** az előző kép ugyanígy.

Az utolsó képen K-t nyomva:
**Hallod:** „Ez volt az utolsó kép az Állatok között. Nyomd meg a K-t, és kezded elölről, vagy Esc-cel visszamész a témákhoz.”

A kép hangja minden képen a gyerek első mozdulatára indul, nem magától. Így a bemondás és a hang soha nem szól egymásra.

### 1.5 Felfedezés

**Te:** megnyomsz egy nyilat.
**Történik:** indító hangjel („pitty, pitty, pitty”), beúszik a háttérhang. Innentől **a felolvasó hallgat**. Csak a kép szól.

**Te:** mozogsz a nyilakkal. Egy lépés a kép kb. huszadrésze, Shift+nyíllal nagyobbat lépsz.
- Ahol a képen hang van, ott beúszik, és a közepe felé erősödik.
- A kép szélén egy halk koppanás jelzi, hogy arra nem lehet tovább menni.

**Te:** Tab vagy Shift+Tab.
**Történik:** a következő vagy előző hangra ugrasz, balról jobbra, fentről lefelé haladva.

**Te:** Enter, egy hangon állva.
**Hallod:** a pedagógus felvett hangját: „Egy nagy cica áll a tetőn, akkora, mint a ház. Kedvesen néz rád, és dorombol.” Ha nincs felvétel, a felolvasó mondja ugyanezt. Ha leírás sincs, csak a nevét: „Macska.”

**Te:** Enter, üres helyen állva.
**Hallod:** „Itt nincs hang. Keress tovább a nyilakkal.”

**Emlékeztető:** ha 15 másodpercig nem találsz hangot:
**Hallod:** „Mozogj a nyilakkal, és keresd a hangokat.” Legfeljebb kétszer, az első megtalált hang után soha.

### 1.6 Súgó (S betű, bárhol a képen)

**Hallod:** „Súgó. Nyilak: mozogsz a képen. Tab: a következő hang. Enter: mi ez? K: következő kép. E: előző kép. I: újra elmondom a kép adatait. Esc: vissza a témákhoz. S: ez a súgó.”

Közben a háttérhang halkan szól tovább.

### 1.7 Vissza a témákhoz

**Te:** Esc.
**Történik:** a háttérhang elhalkul, visszakerülsz a témákhoz, arra a témára, amelyiket elindítottad.
**Hallod:** „Színhang. Állatok, 4 kép, link.”

### 1.8 Visszatérés később

**Hallod:** „Színhang. Címsor, 1. szint: Színhang. Itt képeket fedezhetsz fel a hangjaikkal. Válassz egy témát.”

A gyakorló kép már nem a bevezető után áll, hanem a témák lista után: „Gyakorló kép, link.” Így egyenesen a témákhoz érsz.

---

## 2. iPad (Lili)

Az iPaden a VoiceOver nem engedi, hogy a weboldal érzékelje az ujjat. Ezért a képet felolvasó nélkül lehet a legjobban felfedezni. A felolvasót a kisegítő gyorsgomb kapcsolja ki és be: háromszor egymás után megnyomva az oldalsó gombot (régebbi iPaden a Kezdő gombot). A felolvasó nélküli részeken a szöveget felvett emberi hang mondja, vagy ha nincs felvétel, a böngésző gépi hangja (lásd 4. fejezet).

### 2.1 Galéria és gyakorló kép

A témák oldala ugyanaz, mint gépen (1.1). Húzással lépsz elemről elemre, dupla koppintással indítasz el egy témát.

A gyakorló kép megnyitásakor:

**Hallod** (VoiceOver): „Gyakorló kép: Tengerpart. Itt megtanulod, hogyan fedezheted fel a képeket az ujjaddal. Ehhez kapcsold ki a felolvasót: nyomd meg háromszor az oldalsó gombot. Ha végeztél, ugyanígy kapcsolod vissza.”

**Te:** háromszor megnyomod az oldalsó gombot.
**Hallod** (iPad): „VoiceOver ki.”
**Te:** megérinted a képernyőt.
**Történik:** az oldal érzékeli az érintést, ebből tudja, hogy a felolvasó ki van kapcsolva. Innentől a felvett hang beszél.

| Lépés | Hallod | Te | Utána hallod |
|---|---|---|---|
| 1 | „Szia! Most én mondom el, mit csinálj. Érintsd meg a képet.” | érintés | (indító hangjel, tenger) „Hallod? Ez a kép háttérhangja.” |
| 2 | „Húzd lassan az ujjad a képen, és figyelj.” | húzás | (hullámok) „Megtaláltál egy hangot! Ha továbbhúzod az ujjad, elhalkul.” |
| 3 | „Keress még egy hangot.” | húzás | (sirály) „Ügyes!” |
| 4 | „Ha tudni szeretnéd, mi szól, koppints kétszer gyorsan, ahol a hangot hallod.” | dupla koppintás | „Egy sirály köröz a hajó fölött.” |
| 5 | „Ha elfelejted, mit hogyan kell, tartsd az ujjad sokáig egy helyen.” | hosszú érintés | (a súgó, lásd 2.3) |
| 6 | „Visszamenni a témákhoz így tudsz: nyomd meg háromszor az oldalsó gombot, és a felolvasó visszakapcsol. Aztán húzd két ujjal egy Z betűt a képernyőre.” | gyorsgomb, kétujjas Z | (VoiceOver) „Ügyes vagy! Most már bármelyik témát elindíthatod.” |

Ha Lili nem kapcsolja ki a felolvasót, a gyakorló felolvasós módban halad tovább (2.4), és ott is végig tud menni rajta.

### 2.2 Egy téma elindítása

**Hallod** (VoiceOver, első alkalom): „Állatok, 1. kép a 4-ből. A macskának négy a lába. Kapcsold ki a felolvasót háromszor megnyomva az oldalsó gombot, és fedezd fel az ujjaddal. A következő képhez húzz két ujjal balra, vagy koppints a Következő gombra lent.”

**Hallod** (VoiceOver, visszatérő alkalom): „Állatok, 1. kép a 4-ből. A macskának négy a lába.”

Kikapcsolt felolvasónál a lapozás: két nagy gomb a képernyő alján, a képen kívül („Előző”, „Következő”), vagy kétujjas húzás balra és jobbra. Az egyujjas húzás a felfedezésé. Új képnél a felvett vagy gépi hang mondja: „2. kép a 4-ből. Hajnali erdő.”

### 2.3 Felfedezés felolvasó nélkül

**Te:** megérinted a képet.
**Történik:** indító hangjel, háttérhang. Ahol az ujjad hangot ér, ott beúszik.

**Te:** dupla koppintás egy hangon.
**Hallod:** a leírását (felvett hang, vagy ha nincs, gépi hang).

**Te:** hosszú érintés.
**Hallod:** „Húzd az ujjad, és keresd a hangokat. Ha tudni szeretnéd, mi szól, koppints kétszer. Visszamenni a felolvasó visszakapcsolásával tudsz.”

**Emlékeztető** 15 másodperc után, legfeljebb kétszer:
**Hallod:** „Húzd lassan az ujjad a képen, és keresd a hangokat.”

**Vissza:** háromszor megnyomod az oldalsó gombot, aztán kétujjas Z. A „Vissza” gomb a bal felső sarokban felolvasó nélkül egy koppintással is működik (látó és gyengénlátó gyereknek, felnőttnek).

### 2.4 Ha a felolvasó bekapcsolva marad

Ilyenkor a kép hangjai egymás után következnek, mint egy lista, utánuk a „Következő kép” gomb.

**Hallod:** „A macskának négy a lába. A kép hangjai következnek. Húzd az ujjad jobbra, és koppints kétszer, hogy meghalld.”
**Te:** húzás jobbra.
**Hallod:** „Macska, gomb.”
**Te:** dupla koppintás.
**Hallod:** a macska hangja, utána a leírása (felvett hang, vagy a VoiceOver mondja).
**Vissza:** kétujjas Z, ahogy megszokta.

---

### Gombsor (látó, gyengénlátó, egér, érintés)

A lapozó alján mindig ugyanaz a három gomb, ugyanabban a sorrendben: **Előző · Kép infó · Következő**. A „Kép infó” újra elmondja a kép adatait (cím, alkotó, rövid leírás, hányadik kép). A „Mi szól itt?” nem állandó gomb: a kép alatti feliratban jelenik meg, csak amikor a gyerek egy hangon áll („Macska · dorombol · Mi szól itt?”). A felirat helye mindig fenn van tartva, hogy a kép ne ugráljon.

## 3. Amikor valami nem úgy megy

| Helyzet | Hallod |
|---|---|
| A galéria lassan töltődik | „Betöltés…”, aztán a galéria |
| A galéria nem töltődik be | „Nem sikerült betölteni a képeket. Próbáld újra.” + „Újra” gomb |
| A kép nem nyílik meg | „Ezt a képet most nem sikerült megnyitni.” + „Újra” és „Vissza a témákhoz” gomb |
| A hangok még töltődnek | Az indító hangjel csak akkor szól, ha minden hang betöltődött; addig: „Betöltés…” |
| Nem szól semmi (iPad némító kapcsoló) | Az első üdvözlésben: „Ha nem hallasz hangot, nézd meg, nincs-e lenémítva az iPad.” |
| Közvetlen link, a hang még nem indult | „Nyomj meg egy gombot, és indul.” |
| A gyerek másik ablakba vált | A háttérhang szünetel, visszatéréskor folytatódik |
| Iskolai gép, több gyerek | A „Gyakorló kép” link mindig ott van a galériában |

## 4. Gépi felolvasás kikapcsolt felolvasónál

> **Elvetve (2026-12-01):** gépi beszéd nincs. Ha nincs felvett leíró hang, csak a hangmező hangja szól.

Kikapcsolt felolvasónál (iPad, felfedezés és gyakorló) a szöveget a böngésző beépített beszédszintézise olvashatja fel (Web Speech API). Ingyenes, nincs plugin vagy kulcs, Safari, Chrome és Edge alatt is működik.

- **Sorrend:** ha van felvett hang, az szól. Ha nincs, a gépi hang olvassa fel a szöveget.
- **Csak felolvasó nélkül.** Bekapcsolt felolvasónál a gyerek saját felolvasója beszél, a saját hangján és tempójában, mert két beszéd egyszerre érthetetlen.
- **Magyar hang:** Apple eszközökön van beépített magyar hang. Windowson és Androidon nyelvi csomag kell. Ha nincs magyar hang, ne szóljon angolul.

## 5. Mit jelent ez a mostani naplóhoz képest (jóváhagyásra)

1. **Gyakorló kép a gyerekeknek.** Felülírja: „Nincs külön bevezetés, bemutató vagy gyakorló kép.”
2. **Felfedezés közben nincs automatikus leírás**, a leírás csak kérésre („Mi szól itt?”). Felülírja: „Hangmező érintésre a felolvasó rögtön a teljes leírást mondja.”
3. **Asztali gépen felfedező mód** (`role="application"`): nyilak, Tab, Enter, S, Esc. Az `application` szerepet a napló csak iPadre vetette el.
4. **iPaden a kisegítő gyorsgomb** kapcsolja ki és vissza a felolvasót. Pontosítja az üdvözlést és a kilépést.
5. **Felvett emberi hangú utasítások** érintős eszközre, gépi hang tartaléknak. Felülírja: „Saját gépi beszéd nincs.”
6. **Tartalék út bekapcsolt VoiceOverrel:** a kép hangjai rövid nevű gombok.
7. **A galéria témák és lapozó lesz** (1.1, 1.3, 1.4): a kezdőoldalon a témák, egy téma a képeit egyenként, lapozva mutatja. Felülírja a galéria kártyarácsát, a kategóriaszűrőt és a „Galéria kártya” leírását.
8. **A szerkesztőben** a hanghoz rövid név kell (ez a „Mi szól itt?” tartaléka). A leíró hang ajánlott.

## 6. Nyitott kérdések

- Melyik eszköz és felolvasó a leggyakoribb? (Az alapítványtól és az iskoláktól.)
- Ki veszi fel az iPades gyakorló kb. 15 mondatát, vagy elég a gépi hang?
- Melyik kép legyen a gyakorló? (Saját jogú, egyszerű, 3 hang.)
- Keresés a témák között: kell-e, ha sok téma lesz?
- Lapozás gépen: K/E, vagy a megszokott Page Down / Page Up?
- Mac VoiceOver: felfedező mód vagy a 2.4-es lista? (Teszt dönt.)
- Teszt vak gyerekekkel: hol és mikor? Ez az egyetlen igazi bizonyíték.
