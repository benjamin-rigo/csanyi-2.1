// Fejlesztői design system oldal (csak `npm run dev` alatt, /design-system). A DESIGN.md tokenjeit és receptjeit
// mutatja a valódi komponenseken, rögzített állapotokkal; a szövegek itt nem a hu.json-ból jönnek, mert az oldal
// nem kerül a buildbe.
import type { ReactNode } from 'react';
import { CircleAlert, Info, Link2, Lock, Plus, Trash2 } from 'lucide-react';
import { ColorPair } from '@/components/design-system/color-pair';
import { StateMatrix, previewState } from '@/components/design-system/state-matrix';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Field, FieldDescription, FieldError, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { InputGroup, InputGroupAddon, InputGroupInput } from '@/components/ui/input-group';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Slider } from '@/components/ui/slider';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';

function Section({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section aria-labelledby={id} className="flex flex-col gap-6">
      <h2 id={id} className="font-heading text-2xl font-extrabold">
        {title}
      </h2>
      {children}
    </section>
  );
}

const Sub = ({ children }: { children: ReactNode }) => <h3 className="text-base font-semibold">{children}</h3>;

export function DesignSystem() {
  return (
    <main className="mx-auto flex max-w-6xl flex-col gap-16 px-6 py-12">
      <header className="flex flex-col gap-2">
        <h1 className="font-heading text-3xl font-extrabold">Színhang 2.1 design rendszer</h1>
        <p className="text-muted-foreground">A DESIGN.md tokenjei és receptjei a valódi komponenseken. Csak fejlesztéskor elérhető.</p>
      </header>

      <Section id="ds-colors" title="Színszerepek">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <ColorPair name="Alap" background="background" foreground="foreground" />
          <ColorPair name="Világos felület" background="card" foreground="card-foreground" />
          <ColorPair name="Művelet és kiválasztás" background="primary" foreground="primary-foreground" />
          <ColorPair name="Halvány szöveg (krémen)" background="background" foreground="muted-foreground" />
          <ColorPair name="Halvány szöveg (kártyán)" background="card" foreground="muted-foreground" />
          <ColorPair name="Hiba" background="card" foreground="destructive" />
          <ColorPair name="Márka (zöld)" background="brand" foreground="brand-foreground" />
          <ColorPair name="Zöld szöveg" background="background" foreground="brand" />
        </div>
        <div className="flex flex-col gap-2">
          <Sub>Felületek (három szint)</Sub>
          <div className="flex flex-wrap gap-4 rounded-xl bg-background p-6">
            <div className="flex h-24 w-48 items-end rounded-xl bg-card p-4">
              <div className="flex h-12 w-full items-center rounded-full bg-muted px-4 text-sm">lágy felület</div>
            </div>
            <div className="flex h-24 w-48 items-end rounded-xl bg-muted p-4 text-sm">lágy felület krémen</div>
          </div>
        </div>
      </Section>

      <Section id="ds-type" title="Betű">
        <div className="flex flex-col gap-3">
          <p className="font-heading text-3xl font-extrabold">38 · Címsor (Bricolage, 800)</p>
          <p className="font-heading text-2xl font-extrabold">30 · Oldalcím</p>
          <p className="text-xl font-bold">24 · Panelcím</p>
          <p className="text-lg font-semibold">19 · Szakaszcím</p>
          <p className="text-base">17 · Szöveg (Source Sans 3)</p>
          <p className="text-sm text-muted-foreground">15 · Segítő szöveg, a legkisebb méret</p>
        </div>
      </Section>

      <Section id="ds-shape" title="Ív és térköz">
        <div className="flex flex-wrap items-end gap-6">
          {[
            ['sm · 8', 'rounded-sm'],
            ['md · 12', 'rounded-md'],
            ['lg · 12 (mező)', 'rounded-lg'],
            ['xl · 16 (kártya)', 'rounded-xl'],
            ['pill (vezérlő)', 'rounded-full'],
          ].map(([name, cls]) => (
            <div key={name} className="flex flex-col items-center gap-2">
              <div className={`size-24 bg-card ${cls}`} />
              <span className="text-sm text-muted-foreground">{name}</span>
            </div>
          ))}
        </div>
        <div className="flex flex-wrap items-end gap-4">
          {[2, 4, 8, 12, 16, 20, 24, 32, 40, 48, 64].map((n) => (
            <div key={n} className="flex flex-col items-center gap-2">
              <div className="bg-primary" style={{ width: n, height: n }} />
              <span className="text-sm text-muted-foreground">{n}</span>
            </div>
          ))}
        </div>
      </Section>

      <Section id="ds-buttons" title="Gombok">
        <StateMatrix
          rows={['default', 'secondary', 'outline', 'ghost', 'destructive', 'link'] as const}
          render={(variant, state) => (
            <Button variant={variant} {...previewState(state)}>
              {variant === 'destructive' ? 'Törlés' : 'Mentés'}
            </Button>
          )}
        />
        <div className="flex flex-wrap items-center gap-4">
          <Button size="lg">Belépés (lg · 56)</Button>
          <Button>Alap (48)</Button>
          <Button size="sm" variant="outline">
            <Plus data-icon="inline-start" />
            Panelen (sm · 40)
          </Button>
          <Button size="icon" variant="ghost" aria-label="Törlés">
            <Trash2 />
          </Button>
          <Button size="icon-sm" variant="ghost" aria-label="Törlés">
            <Trash2 />
          </Button>
        </div>
      </Section>

      <Section id="ds-select" title="Kiválasztás: fül és eszköz a sávban">
        <div className="grid gap-8 md:grid-cols-2">
          <div className="flex flex-col gap-3 rounded-xl bg-card p-6">
            <Sub>Fülsor (kártyán)</Sub>
            <Tabs defaultSelectedKey="sounds">
              <TabsList aria-label="Fülek" className="w-full">
                <TabsTrigger id="project">Projekt</TabsTrigger>
                <TabsTrigger id="sounds">Hangok</TabsTrigger>
                <TabsTrigger id="share">Megosztás</TabsTrigger>
              </TabsList>
              <TabsContent id="project" />
              <TabsContent id="sounds" />
              <TabsContent id="share" />
            </Tabs>
          </div>
          <div className="flex flex-col gap-3 rounded-xl bg-background p-6">
            <Sub>Eszköztár (krémen)</Sub>
            <div className="w-fit rounded-full bg-muted p-1">
              <ToggleGroup aria-label="Eszközök" selectionMode="single" defaultSelectedKeys={['brush']} size="sm" spacing={1}>
                <ToggleGroupItem id="brush">Ecset</ToggleGroupItem>
                <ToggleGroupItem id="eraser">Radír</ToggleGroupItem>
                <ToggleGroupItem id="points">Pontok</ToggleGroupItem>
              </ToggleGroup>
            </div>
          </div>
        </div>
        <StateMatrix
          rows={['eszköz'] as const}
          states={['default', 'hover', 'focus', 'selected', 'disabled']}
          render={(_, state) => (
            <ToggleGroup
              aria-label="Állapot"
              selectionMode="single"
              size="sm"
              defaultSelectedKeys={state === 'selected' ? ['x'] : []}
              isDisabled={state === 'disabled'}
            >
              <ToggleGroupItem id="x" {...(['hover', 'focus'].includes(state) ? { 'data-preview': state } : {})}>
                Ecset
              </ToggleGroupItem>
            </ToggleGroup>
          )}
        />
      </Section>

      <Section id="ds-badges" title="Címkék">
        <div className="flex flex-wrap gap-3 rounded-xl bg-card p-6">
          <Badge variant="secondary">Linkkel elérhető</Badge>
          <Badge variant="secondary">Nincs hang</Badge>
          <Badge>Első lépések</Badge>
          <Badge variant="destructive">Levéve</Badge>
        </div>
      </Section>

      <Section id="ds-inputs" title="Mezők">
        <div className="grid gap-8 rounded-xl bg-card p-6 md:grid-cols-2">
          <Field>
            <FieldLabel htmlFor="ds-title">Cím</FieldLabel>
            <Input id="ds-title" defaultValue="A macskának négy a lába" />
            <FieldDescription>Rövid, a galériában is ez látszik.</FieldDescription>
          </Field>
          <Field data-invalid>
            <FieldLabel htmlFor="ds-email">E-mail cím</FieldLabel>
            <Input id="ds-email" defaultValue="nev@" aria-invalid />
            <FieldError>Írj be egy érvényes e-mail címet.</FieldError>
          </Field>
          <Field>
            <FieldLabel htmlFor="ds-pass">Jelszó</FieldLabel>
            <InputGroup>
              <InputGroupInput id="ds-pass" type="password" defaultValue="titok1234" />
              <InputGroupAddon>
                <Button size="icon-sm" variant="ghost" className="rounded-sm" aria-label="Jelszó megjelenítése">
                  <Lock />
                </Button>
              </InputGroupAddon>
            </InputGroup>
          </Field>
          <Field>
            <FieldLabel htmlFor="ds-disabled">Letiltva</FieldLabel>
            <Input id="ds-disabled" defaultValue="Csak megtekintés" disabled />
          </Field>
          <Field className="md:col-span-2">
            <FieldLabel htmlFor="ds-desc">Leírás</FieldLabel>
            <Textarea id="ds-desc" defaultValue="Egy macska áll a háztetőn, alatta két madár." />
          </Field>
        </div>
        <div className="grid gap-8 rounded-xl bg-card p-6 md:grid-cols-3">
          <div className="flex items-center gap-3">
            <Checkbox defaultSelected aria-labelledby="ds-cb" />
            <Label id="ds-cb">Maradjak bejelentkezve</Label>
          </div>
          <div className="flex items-center gap-3">
            <Switch defaultSelected aria-labelledby="ds-sw" />
            <Label id="ds-sw">Leírások</Label>
          </div>
          <div className="flex flex-col gap-2">
            <Label id="ds-vol">Hangerő</Label>
            <Slider aria-labelledby="ds-vol" defaultValue={40} />
          </div>
          <RadioGroup defaultValue="link" aria-label="Ki láthatja?" className="md:col-span-2">
            {[['private', 'Privát', Lock], ['link', 'Linkkel elérhető', Link2]].map(([v, l, I]) => {
              const Ico = I as typeof Lock;
              return (
                <div key={v as string} className="flex items-center gap-3">
                  <RadioGroupItem value={v as string} aria-label={l as string} />
                  <span className="flex items-center gap-2">
                    <Ico className="size-4" />
                    {l as string}
                  </span>
                </div>
              );
            })}
          </RadioGroup>
          <Progress aria-label="Haladás" value={33} />
        </div>
      </Section>

      <Section id="ds-feedback" title="Visszajelzés és tárolók">
        <div className="grid gap-6 rounded-xl bg-card p-6 md:grid-cols-2">
          <Alert>
            <Info />
            <AlertTitle>A galériába ez még hiányzik</AlertTitle>
            <AlertDescription>Rövid leírás, háttérhang.</AlertDescription>
          </Alert>
          <Alert variant="destructive">
            <CircleAlert />
            <AlertTitle>Nem sikerült menteni.</AlertTitle>
          </Alert>
        </div>
        <div className="grid gap-6 md:grid-cols-3">
          <Card>
            <CardHeader>
              <CardTitle>Mező</CardTitle>
              <CardDescription>2 hangmező · 2026. nov. 30.</CardDescription>
            </CardHeader>
            <CardContent>
              <Badge variant="secondary">Linkkel elérhető</Badge>
            </CardContent>
            <CardFooter>
              <Button size="sm" variant="outline">
                Megnyitás
              </Button>
            </CardFooter>
          </Card>
        </div>
      </Section>

      <Section id="ds-rules" title="Szabályok">
        <ul className="flex list-disc flex-col gap-2 pl-6 text-base">
          <li>Kiválasztás mindig fekete pill a lágy sávban; zöld csak márka (és az Első lépések útmutató jele).</li>
          <li>Halvány szín a fekete átlátszó változata: lágy felület 6%, határvonal 10%. Nincs szürke, nincs homok a homokon.</li>
          <li>Elemen nincs 1 px-es keret: mező és másodlagos gomb 2 px; a kártya a felületével válik el.</li>
          <li>Vezérlő pill; konténer 12 (beágyazott) vagy 16 (kártya, ablak).</li>
          <li>Fókusz: 3 px fekete gyűrű 2 px réssel, azonnal.</li>
        </ul>
      </Section>
    </main>
  );
}
