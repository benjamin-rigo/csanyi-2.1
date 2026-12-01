# 2.1 döntési lista (jóváhagyva 2026-12-01)

A 2.1 koncepciójának és működésének döntései. Mind a 16 pont jóváhagyva (2026-12-01), átvezetve a döntésnaplóba (`docs/dontesnaplo.md`); eltérés esetén a napló az érvényes.

## A. Gyerek oldal

1. **Belépés a képhez:** témák és lapozó (a 2.1), nem galéria kategóriaszűrővel. Ajánlás: a 2.1.
2. **A hang indítása:** a „Felfedezés indítása” gomb marad, és az első érintés is indít.
3. **Kép infó ablak:** csak a téma első képénél; lapozáskor a következő kép rögtön indul rövid bemondással; kérésre (I) bármikor.
4. **Gépi beszéd:** kikerül. Ha nincs felvett leíró hang, csak a hangmező hangja szól, a felolvasónak a szöveg.
5. **Billentyűzet a képen:** virtuális ujj a nyilakkal, Tab a hangmezőkre (`role="application"`), NVDA- és JAWS-teszt után.
6. **Gyorsbillentyűk:** K/E lapozás, I infó, S súgó, L leírások, Esc vissza; maradnak.
7. **Gyakorló kép gyerekeknek:** most nem; az eszközös teszt után újra.
8. **iPad VoiceOverrel:** az üdvözlés javasolja a kikapcsolást; az első valódi eszközös teszt tárgya.
9. **Kilépés:** Esc és Vissza a témákhoz (nem a galériába).
16. **A kép megnyitásakor (2026-12-01, Benjámin ötlete, a lapozónál vesszük elő):** miután a felolvasó elmondta a kép leírását, alatta legyen a „Kép indítása” és a „Következő kép”, hogy a gyerek rögtön válasszon.

## B. Pedagógus oldal

10. **Onboarding:** az első saját projektnél vezetett túra a Megosztásig, utána buboréksúgós kiemelések; a minta és a gyakorló projekt helyett. Pedagógusonként egyszer, átugorható, a Súgóból újraindítható.
11. **Új projekt:** mindig elérhető.
12. **A szerkesztő felépítése:** Projekt, Hangok, Megosztás fül; az Előnézet a lapozót nyitja.

## C. Dokumentumok és projekt

13. **A 2.1 önálló projekt** (saját repó, saját Pages, 2026-12-01 óta saját Supabase-projekt). A dokumentumai csak a 2.1-ről szóljanak.
14. **Dokumentumok szerepe:** a napló a termék és működés döntéseit tartalmazza, a vizuális rész a DESIGN.md-be kerül; a journey jóváhagyott része a naplóba; a CLAUDE.md és a PRODUCT.md a valós állapotot írja.
15. **`?mod=kitoltes` kísérlet:** most nem kell; az iPades teszt dönt.

## Design-kör (a működés után)

- A főoldal nagy, fekete pill gombjai és a 17 px-es alapbetű a gyári shadcn-re állással elvesztek; a témán és a gombreceptben jönnek vissza, minden oldalra egyszerre.
- A főoldal saját folyékony (`clamp`) térközei és csempéi (28 px ív, folyékony belső margó és magasság) a `24c7dc5` előtti `Home.tsx` szerint állnak vissza; a lépcsős térközskála csak az alkalmazásfelületre vonatkozik, a főoldalra nem.
