# Színhang 2.1

A 2.1 külön projekt: saját repó (`benjamin-rigo/csanyi-2.1`, itt a `v2` ágon fejlesztve, a `v21` remote `main` ágára kerül), saját GitHub Pages, saját Supabase-projekt (`csanyi-2.1`). A 2.0 (`main` ág, `benjamin-rigo/csanyi-2.0`) külön él, ide nem keverjük.

Webes alkalmazás, amelyben pedagógusok képekhez **hangmezőket** (a kép hangos területei) és hangokat társítanak, vak, gyengénlátó és látó gyerekek pedig érintéssel (táblagép) vagy egérrel és billentyűzettel (asztali gép) felfedezik a képet. A gyerek oldal témákból és egy teljes képernyős lapozóból áll.

## Mielőtt bármit csinálsz

1. Olvasd el a `docs/dontesnaplo.md`-t. Ez a jóváhagyott döntések listája, minden megvalósítást ezzel kell összevetni. Ha a terv és a napló eltér, a napló az érvényes.
2. A képernyők tervei: `docs/design/README.md` (a 2.0 tervei; a gyerek oldalon a 2.1 témák és lapozó a napló szerint érvényes).
3. Ha valami nincs eldöntve vagy ellentmond a naplónak, kérdezz, ne találj ki saját megoldást.

## Munkaszabályok

- **Egy téma egyszerre.** Képernyőnként vagy funkciónként haladunk, és mindegyik végén átnézés jön.
- **Ha a kérdés az, hogy „hogyan javítsuk X-et”, az megbeszélést jelent**, nem engedélyt az azonnali megvalósításra. Előbb 2–3 lehetőség, ajánlással, rövid indoklással.
- **Rövid válaszok**, magyarul. Kerüld a gondolatjeleket (—) és a tipikus AI-fordulatokat.
- **Hálózati parancsoknál mondd el, mit csinálsz és miért** (telepítés, push, deploy, API-hívás).
- **Csak ingyenes megoldások.** Fizetős API, havidíjas szolgáltatás nem.
- A `docs/dontesnaplo.md`-t csak jóváhagyott döntéssel frissítsd, ne minden feladat után.
- **Ha új hely hivatkozik képre vagy hangra a tárhelyen** (pl. profilkép, saját hangok listája), a `cleanup_orphans()` függvényt is bővíteni kell, különben a napi takarítás 7 nap után törli a fájlt.
- **A projektet átadjuk a Csányi Alapítványnak.** Minden új fiók, kulcs, titok, külső szolgáltatás vagy beégetett cím bekerül a `docs/atadas.md`-be (mi van most, és mit kell átállítani).

## Stack

- React 19, Vite, TypeScript, react-router 7.
- **shadcn/ui** (React Aria alapú „aria-nova” stílus, `src/components/ui/`, `components.json`) és Tailwind 4. A 2.1-ben a HeroUI teljesen kikerült (2026-12-01). Ahol van shadcn komponens, azt használd (a projekt `.claude/skills/shadcn` szabályai szerint); ahol nincs (lista, eszköztár), a `react-aria-components` elemét. Szöveges mező: `TextInputField` / `TextAreaField` (`src/components/AuthFields.tsx`).
- Backend: **Supabase**, saját projekt (`csanyi-2.1`, ingyenes csomag, Frankfurt; ref a `.mcp.json`-ban). A Supabase MCP ezen a projekten dolgozik, migráció és Edge Function onnan is mehet. A böngésző a publikus kulccsal közvetlenül hívja (`.env`, `src/lib/supabase.ts`); a hozzáférést az RLS szabályok védik. A `service_role` kulcs soha nem kerül a repóba.
- Séma: `supabase/migrations/` (időbélyeges fájlnév). Új változás mindig új migrációs fájl, a régit nem írjuk át. Futtatás előtt PGlite-tal helyben kipróbálható. A gyerek oldal a `gallery()` és `shared_project(id)` függvényekből olvas, a `src/lib/data.ts` felülete ugyanaz maradt.
- Deploy: egyelőre **GitHub Pages** (`.github/workflows/deploy.yml`), Vercel most nem. Az alapcímet (`/<repó neve>/`) a workflow adja át `BASE_PATH`-ként; ezért minden fájlra `assetUrl()`-lel (`src/lib/data.ts`) hivatkozz, az adatfájlokban az utak relatívak, a router `basename`-et kap. Közvetlen útvonalakhoz a build `dist/404.html`-t is készít.

## Semmi nincs beégetve

- **Szövegek:** `src/content/hu.json`, a `t('kulcs', {változó})` függvénnyel (`src/lib/i18n.ts`).
- **Adatok:** Supabase. **Beállítások:** `public/data/config.json` (hangerők, időzítések, linkek, jelszó minimális hossza). A `/`-rel kezdődő link az alkalmazáson belüli (a router kezeli).
- **Kinézet:** `DESIGN.md` → shadcn téma (`src/index.css`); `src/styles/tokens.css` csak az elrendezés tokenjei. A saját CSS-ben nem lehet nyers px vagy szín, csak token.

## Vizuális szabályok

- **UI munka előtt és jelentés előtt a `shadcn-rules` skill** (`~/.claude/skills/shadcn-rules`) az irányadó: gyári minta (`Field`, `data-icon`, gyári ablak-szélesség), testreszabás csak témán és `cva`-n, elrendezés flex/grid `gap`-pel, mérés négy szélességben. A gyerek oldalon a célterület legalább 48 px, a gombok lapozáskor nem mozdulnak el.

- **A forrás a `DESIGN.md`** (2.1). A shadcn témája (`src/index.css`: `:root`, `.dark`, `@theme inline`) ezt képezi le; a komponensek (`src/components/ui`) csak a `cva` receptjeikben térnek el a gyáritól. Új szín, ív, méret vagy térköz előbb a `DESIGN.md`-be kerül, mérve, utána a témába; oldalon vagy komponensben egyedi érték tilos.
- Ellenőrzés: a `/design-system` oldal (csak `npm run dev` alatt) minden komponenst rögzített állapotokkal és mért kontraszttal mutat.
- A saját CSS (`src/index.css` eleje) csak elrendezés és a shadcn-ben nem létező elemek (képnézet, rajzterület, feltöltő mező). Összerakott osztálynév (pl. `icon-${size}`) és a kódban `querySelector`-ral keresett osztály szabályát ne töröld halottnak.
- Szöveg legalább 15 px; térköz csak a skálán (2–128 px), folyékony `clamp()` térköz nincs.

## Akadálymentesség

- Cél: **WCAG 2.2 AA**. Minden képernyő után futtass axe-core ellenőrzést (pl. Playwrighttal), és nézd meg billentyűzettel is.
- **Minden képernyőt négy szélességben nézz meg** (1440, 1024, 768, 390; képernyőképpel is), és vedd fel az `e2e/layout.spec.ts`-be (nincs vízszintes görgetés, egymásra csúszó vagy a saját területéből kilógó elem). Felületi rétegek: szürke elem csak fehér felületen (napló, Vizuális rendszer).
- A gyerek oldal felolvasós viselkedése (Kép infó, indítás, hangmezők, emlékeztető, kilépés) pontosan a naplóban van leírva, attól ne térj el. Gépen a kép `role="application"`: a nyilak virtuális ujjat mozgatnak, a Tab a hangmezőkre ugrik; az üres rész néma. Gépi beszéd nincs.
- A hang Web Audio API-val szól (`src/lib/audio.ts`). A feloldás a „Felfedezés indítása” gombnál vagy az első érintésnél történik (a böngésző csak felhasználói mozdulatra enged hangot).

## Szerkezet

```
src/
  pages/Home.tsx         főoldal: tájékoztató, témák, pedagógus belépés
  pages/Player.tsx       teljes képernyős lapozó (/tema/:téma/:n, /kep/:id): Kép infó, kép, gombsor
  pages/Help.tsx         Súgó (/sugo, nyilvános; szöveg: hu.json help)
  pages/DesignSystem.tsx csak `npm run dev` alatt (/design-system)
  pages/teacher/         Login, RequestAccess (/hozzaferes), ForgotPassword, NewPassword, AccountSetup, MyProjects, Editor (a /minta csak olvasható minta, a túrából kikerült), Profile, Admin (Fiókok fül, csak adminnak), GalleryAdmin (az Admin Galéria füle)
  components/            SiteHeader (DocLink), AuthLayout, AuthFields, TeacherLayout, NewProjectModal, Thumb, Icon
  components/ui/         gyári shadcn (aria-nova) komponensek, plusz TextLink
  components/editor/     TourPanel (onboarding-túra), DrawingCanvas, SoundsPanel, ProjectPanel, SharePanel, SoundPicker, LibraryTab, SoundCard, VoiceRecorder
  components/design-system/  a /design-system oldal elemei
  lib/                   data, supabase, teacher, admin, onboarding, history, editor, contour, geometry, i18n, audio, device, utils (cn)
  content/hu.json        felületi szövegek
  styles/tokens.css      elrendezési tokenek (a színek a témából)
public/data/config.json      beállítások
public/media, sounds         a kezdő projektek képei és hangjai
supabase/migrations/         adatbázis séma és kezdő adatok
supabase/functions/          Edge Functions: freesound, teacher-account, storage-cleanup (pg_cron hívja)
supabase/templates/          magyar levélsablonok, a Supabase felületére kell bemásolni
docs/dontesnaplo.md          döntésnapló (fő példány)
docs/dontesi-lista-2.1.md    a 2.1 döntési listája (jóváhagyva 2026-12-01) és a design-kör jegyzetei
docs/gyerek-felolvaso-journey.md  a gyerek oldal felolvasós útja (háttér a döntésekhez)
docs/atadas.md               átadási lista (fiókok, kulcsok, mit kell átállítani)
docs/design/                 a 2.0 képernyőtervei
```

## Állapot (2.1, 2026-12-01)

- **Kész:** főoldal témákkal, teljes képernyős lapozó, a pedagógus oldal teljesen gyári shadcn-en (a HeroUI kikerült), saját Supabase-projekt (séma, Edge Functions, cron, Vault, admin).
- **Sorrend:** (1) döntések a dokumentumokban (kész), (2) design system (kész, 2026-12-01: `DESIGN.md`, betűszerepek, sűrűség, gyári shadcn + `Item`/`Field`, mérőszkript), (3) a működés rendbetétele flow-nként a napló szerint: az ablak melletti érintés indítsa a felfedezést, onboarding-túra az első saját projektnél.
- **Élő teszt:** https://benjamin-rigo.github.io/csanyi-2.1/ (a `v21` remote `main` ágára pusholva frissül). Push csak jóváhagyással.
- **Migrációk:** a Supabase MCP-vel (`apply_migration`) vagy a SQL Editorban. Új migrációt előbb PGlite-tal helyben kipróbálunk; a Vaultot, pg_cront és pg_net-et használó `…storage_cleanup_schedule`, `…secret_fix`, `…pg_net_schema` PGlite-ban nem fut.
- **Biztonság:** a `gallery()`, `shared_project()` és `request_access()` szándékosan nyilvános; minden admin függvény `is_admin()`-nal ellenőriz; a kiszivárgott jelszavak szűrése csak fizetős csomagban van.
- **Galéria szabályai:** a feltételeket a kliens (`projectMissing`) és az adatbázis (`project_missing()`) is ellenőrzi, a kettőt együtt kell módosítani. Levett kép = linkkel elérhető projekt levételi okkal.
- **Hang:** a hangmező alakja `multipolygon`; hangrétegek (`sound_layers`, `background_layers`); lágy szél (`fields.edge_softness`, `SceneAudio.setFields`).
- **Jogi linkek:** amíg a `config.json`-ban `#`, letiltva látszanak „(hamarosan)” felirattal (`DocLink`).

## Hátra van

1. A felhasználónál: `FREESOUND_API_KEY` titok a `csanyi-2.1` projektben, teszt-fiók a `.env.test.local`-ba.
2. Az alapítvány adja: Akadálymentességi nyilatkozat, Adatvédelmi tájékoztató, ÁSZF (`config.json` links).
3. iPades és NVDA/JAWS kézi teszt felolvasóval (napló, nyitott témák).
4. Átadás: `docs/atadas.md`.
- A nyitott témák listája a napló végén.

## Parancsok

```
npm install
npm run dev      # fejlesztői szerver
npm run build    # típusellenőrzés + build
npm run lint
npm run test:e2e # Playwright + axe (asztali Chrome és iPad WebKit); a pedagógus tesztekhez .env.test.local kell
```
