import { cn } from '@/lib/utils';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { textVariants } from '@/components/ui/typography';
import { useEffect, useId, useRef, type CSSProperties, type ReactNode, type RefObject } from 'react';
import { GridList, GridListItem } from 'react-aria-components';
import { DropdownMenu, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Field, FieldDescription, FieldLabel, FieldTitle } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { TextAreaField } from '@/components/AuthFields';

import type { EditorField, EditorLayer, EditorProject, EditorSound } from '../../lib/editor';
import type { Guide } from '../../lib/onboarding';
import { t } from '../../lib/i18n';
import { Icon } from '../Icon';
import { fieldColorVar } from './DrawingCanvas';
import { SoundCard } from './SoundCard';
import { VoiceRecorder } from './VoiceRecorder';

/** Lefúrós listasor: az egész sor egy művelet (a hangmező vagy a háttérhang részletei). */
// Listasor: önálló lapka, 8 px ív (DESIGN.md: listasor), egymástól kis közzel; a benne lévő színlapka 4 px (d = 16 > R).
const rowClass =
  'flex cursor-pointer items-center gap-related rounded-lg bg-raised p-related outline-none hover:bg-raised-hover data-focus-visible:ring-3 data-focus-visible:ring-ring';

/** Egy listasor „…” menüjének pontja (a hangkártyáéval azonos minta). */
type RowMenuItem = { id: string; label: string; icon: string; destructive?: boolean; onAction: () => void };

/**
 * A Hangok fül listasora: a háttérhang és a hangmező ugyanígy épül fel. Az egész sor a részletekre visz;
 * ha van menü, a „…” gomb a sorban (GridList: a sorban lehet gomb, a felolvasó és a billentyűzet is eléri).
 */
function SoundRow({ id, textValue, className = rowClass, lead, title, sub, chips, menu, menuLabel }: {
  id: string;
  textValue: string;
  className?: string;
  lead: ReactNode;
  title: ReactNode;
  sub?: ReactNode;
  chips?: ReactNode;
  menu?: RowMenuItem[];
  menuLabel?: string;
}) {
  return (
    <GridListItem id={id} textValue={textValue} className={className}>
      {lead}
      <span className="flex min-w-0 flex-1 flex-col gap-snug">
        <span className="truncate font-semibold">{title}</span>
        {sub && <span className="text-sm text-muted-foreground">{sub}</span>}
        {chips && <span className="mt-1 flex flex-wrap gap-1">{chips}</span>}
      </span>
      {menu && menu.length > 0 && (
        <DropdownMenuTrigger>
          <Button size="icon" variant="ghost" aria-label={menuLabel}>
            <Icon name="more" />
          </Button>
          <DropdownMenu placement="bottom end">
            {menu.map((m) => (
              <DropdownMenuItem key={m.id} id={m.id} textValue={m.label} variant={m.destructive ? 'destructive' : 'default'} onAction={m.onAction}>
                <Icon name={m.icon} />
                {m.label}
              </DropdownMenuItem>
            ))}
          </DropdownMenu>
        </DropdownMenuTrigger>
      )}
      <Icon name="chevron" />
    </GridListItem>
  );
}

export type Selection = { kind: 'background' } | { kind: 'field'; id: string } | null;

function VolumeSlider({
  id,
  value,
  onChange,
  help,
  label = t('teacher.editor.fields.volume'),
}: {
  id: string;
  value: number;
  onChange: (v: number) => void;
  help?: string;
  label?: ReactNode;
}) {
  const percent = Math.round(value * 100);
  return (
    <div className="flex flex-col gap-row">
      <div className="flex justify-between">
        <Label id={`${id}-label`}>{label}</Label>
        <span aria-hidden="true">{percent}%</span>
      </div>
      <Slider
        id={id}
        aria-labelledby={`${id}-label`}
        value={percent}
        minValue={0}
        maxValue={100}
        onChange={(v) => onChange((v as number) / 100)}
        formatOptions={{ style: 'unit', unit: 'percent' }}
      />
      {help && <FieldDescription>{help}</FieldDescription>}
    </div>
  );
}

function AddTile({
  label,
  onPress,
  isDisabled,
  className,
}: {
  label: string;
  onPress: () => void;
  isDisabled?: boolean;
  className?: string;
}) {
  return (
    <Button variant="outline" onPress={onPress} isDisabled={isDisabled} className={`w-full ${className ?? ''}`}>
      <Icon name="plus" data-icon="inline-start" />
      {label}
    </Button>
  );
}

/**
 * Hangrétegek (döntésnapló, 2026-11-18): egyszerre szólnak, mindegyik saját hangerővel. Rétegenként csere,
 * hangerő és eltávolítás; alul új réteg hozzáadása.
 */
function LayerList({
  id,
  layers,
  loops = false,
  readOnly,
  addLabel,
  addClass,
  onPick,
  onVolume,
  onRemove,
}: {
  id: string;
  layers: EditorLayer[];
  loops?: boolean;
  readOnly: boolean;
  addLabel: string;
  addClass?: string;
  onPick: (index: number | null) => void;
  onVolume: (index: number, volume: number) => void;
  onRemove: (index: number) => void;
}) {
  return (
    <div className="flex flex-col gap-row">
      <FieldTitle>{t('teacher.editor.layers.title')}</FieldTitle>
      {layers.length > 0 && (
        <ul className="flex flex-col gap-row">
          {layers.map((l, i) => (
            <li key={`${l.sound.id}-${i}`}>
              {/* A hang műveletei (csere, eltávolítás) a kártya „…” menüjében, a hangerő a kártyán belül */}
              <SoundCard
                sound={l.sound}
                loops={loops}
                menu={[
                  { id: 'replace', label: t('teacher.editor.sound.replace'), icon: 'refresh', onAction: () => onPick(i) },
                  { id: 'remove', label: t('teacher.editor.background.remove'), icon: 'trash', destructive: true, onAction: () => onRemove(i) },
                ]}
              >
                <VolumeSlider
                  id={`${id}-volume-${i}`}
                  value={l.volume}
                  onChange={(v) => onVolume(i, v)}
                  label={
                    <>
                      {t('teacher.editor.fields.volume')}
                      <span className="sr-only">: {l.sound.title}</span>
                    </>
                  }
                />
              </SoundCard>
            </li>
          ))}
        </ul>
      )}
      <AddTile
        label={addLabel}
        onPress={() => onPick(null)}
        isDisabled={readOnly}
        className={addClass}
      />
    </div>
  );
}

/**
 * Hangok fül (11, 11b), lefúrós szerkezettel: a lista (háttérhang, hangmezők) sorára kattintva
 * a panel a részletekre vált; a „Hangok” gombbal vissza, a fókusz ugyanarra a sorra kerül.
 */
export function SoundsPanel({
  project,
  selection,
  onSelect,
  userId,
  onAddField,
  onPickSound,
  onLayerVolume,
  onRemoveLayer,
  onFieldChange,
  onFieldVoice,
  onDeleteField,
  readOnly = false,
  guide = null,
}: {
  project: EditorProject;
  selection: Selection;
  onSelect: (s: Selection) => void;
  userId: string;
  onAddField: () => void;
  /** Hangválasztó: új réteg (index: null) vagy a réteg hangjának cseréje. */
  onPickSound: (target: 'background' | string, index: number | null) => void;
  onLayerVolume: (target: 'background' | string, index: number, volume: number) => void;
  onRemoveLayer: (target: 'background' | string, index: number) => void;
  onFieldChange: (id: string, patch: Partial<Pick<EditorField, 'name' | 'description' | 'softness'>>) => void;
  onFieldVoice: (id: string, sound: EditorSound | null) => void;
  onDeleteField: (field: EditorField) => void;
  /** Minta: a listák és részletek megnézhetők, de nem módosíthatók. */
  readOnly?: boolean;
  /** Első lépések: a kék kerettel kiemelt elem. */
  guide?: { guide: Guide; field?: string } | null;
}) {
  const bgs = project.backgrounds;
  // A listában a hangok száma áll, nem a nevük: a fájlnév nem mond semmit, a részletekben megvan.
  const count = (layers: EditorLayer[]) => t('teacher.editor.layers.soundCount', { n: layers.length });
  const field = selection?.kind === 'field' ? (project.fields.find((f) => f.id === selection.id) ?? null) : null;
  const fieldName = (f: EditorField) => f.name.trim() || t('teacher.editor.fields.untitled');
  const guideClass = (g: Guide) => (guide?.guide === g ? 'guide-target' : undefined);

  const detailHeading = useRef<HTMLElement>(null);
  const nameId = useId();
  const lastRow = useRef<string | null>(null);
  const selectionKey = selection ? (selection.kind === 'field' ? selection.id : 'background') : null;

  // Részletre váltáskor a fókusz a címre, visszalépéskor arra a sorra kerül, ahonnan jött.
  useEffect(() => {
    if (selectionKey) {
      lastRow.current = selectionKey;
      detailHeading.current?.focus();
    } else if (lastRow.current) {
      // A react-aria a lista sorait a következő renderelési körben teszi ki, ezért egy képkockát várunk.
      const key = lastRow.current;
      const frame = requestAnimationFrame(() => document.querySelector<HTMLElement>(`.panel-list [data-key="${key}"]`)?.focus());
      return () => cancelAnimationFrame(frame);
    }
  }, [selectionKey]);

  // Görgetéskor is a panel tetején marad, hogy ne kelljen visszagörgetni a visszalépéshez.
  // A lefúrós nézet felső sora: vissza a listához, jobbra a nézet törlés gombja (ne a panel alján kelljen keresni).
  const back = (action?: ReactNode) => (
    <div className="sticky top-0 z-10 -mx-page flex items-center justify-between gap-tight bg-card px-page pt-tight pb-related">
      <Button
        variant="ghost"
        className={`panel-back ${guideClass('back') ?? ''}`}
        aria-label={t('teacher.editor.panelBackLabel')}
        onPress={() => onSelect(null)}
      >
        <Icon name="back" data-icon="inline-start" />
        {t('teacher.editor.panelBack')}
      </Button>
      {action}
    </div>
  );

  if (selection?.kind === 'background') {
    return (
      <section className="flex flex-col gap-group pt-related" aria-labelledby="bg-detail">
        {back()}
        <h2 id="bg-detail" ref={detailHeading as RefObject<HTMLHeadingElement>} tabIndex={-1} className={cn(textVariants({ role: 'heading' }), 'flex items-center gap-4')}>
          <span className="grid size-8 shrink-0 place-items-center rounded-full bg-muted" aria-hidden="true">
            <Icon name="music" />
          </span>
          {t('teacher.editor.background.detailTitle')}
        </h2>
        <fieldset disabled={readOnly} className="m-0 flex min-w-0 flex-col gap-group border-0 p-0">
          <LayerList
            id="bg"
            layers={bgs}
            loops
            readOnly={readOnly}
            addLabel={t('teacher.editor.background.add')}
            onPick={(i) => onPickSound('background', i)}
            onVolume={(i, v) => onLayerVolume('background', i, v)}
            onRemove={(i) => onRemoveLayer('background', i)}
          />
          <FieldDescription>{t('teacher.editor.background.help')}</FieldDescription>
        </fieldset>
      </section>
    );
  }

  if (field) {
    const index = project.fields.indexOf(field);
    return (
      <section className="flex flex-col gap-group pt-related" aria-labelledby="field-detail">
        {back()}
        {/* A cím maga a név: itt lehet átírni. A felirata látszik, mint a többi mezőé. */}
        <h2 id="field-detail" className="sr-only">
          {t('teacher.editor.fields.detailTitle')}
        </h2>
        <fieldset disabled={readOnly} className="m-0 flex min-w-0 flex-col gap-group border-0 p-0">
          <Field>
            <FieldLabel htmlFor={nameId}>
              {t('teacher.editor.fields.nameLabel')}
            </FieldLabel>
            <div className="flex items-center gap-related *:data-[slot=input]:min-w-0 *:data-[slot=input]:flex-1">
              <span className="field-swatch" style={{ '--c': fieldColorVar(index) } as CSSProperties} aria-hidden="true" />
              <Input
                id={nameId}
                ref={detailHeading as RefObject<HTMLInputElement>}
                value={field.name}
                onChange={(e) => onFieldChange(field.id, { name: e.target.value })}
                placeholder={t('teacher.editor.fields.untitled')}
                aria-describedby={`${nameId}-desc`}
                className={`title-input ${guideClass('name') ?? ''}`}
              />
            </div>
            <FieldDescription id={`${nameId}-desc`}>{t('teacher.editor.fields.nameHelp')}</FieldDescription>
          </Field>
          {field.polygons.length === 0 && (
            <Alert>
              <AlertDescription>{t('teacher.editor.fields.shapeHint')}</AlertDescription>
            </Alert>
          )}
          <LayerList
            id="field"
            layers={field.sounds}
            readOnly={readOnly}
            addLabel={t('teacher.editor.fields.addSound')}
            addClass={field.sounds.length ? undefined : guideClass('add-sound')}
            onPick={(i) => onPickSound(field.id, i)}
            onVolume={(i, v) => onLayerVolume(field.id, i, v)}
            onRemove={(i) => onRemoveLayer(field.id, i)}
          />
          <TextAreaField
            label={t('teacher.editor.fields.description')}
            value={field.description}
            onChange={(description) => onFieldChange(field.id, { description })}
            description={t('teacher.editor.fields.descriptionHelp')}
            className={guideClass('description')}
          />
          <VoiceRecorder
            key={field.id}
            sound={field.descriptionSound}
            fieldName={field.name}
            userId={userId}
            onChange={(s) => onFieldVoice(field.id, s)}
          />
        </fieldset>
        {/* Törlés mindig a panel végén (projekt, hangmező): cím és magyarázat együtt, alatta a gomb. */}
        <section className="flex flex-col items-start gap-related pt-group" aria-labelledby="field-delete">
          <div className="flex flex-col gap-row">
            <FieldTitle id="field-delete" role="heading" aria-level={3}>
              {t('teacher.editor.fields.deleteTitle')}
            </FieldTitle>
            <FieldDescription>{t('teacher.editor.fields.deleteText')}</FieldDescription>
          </div>
          <Button
            variant="destructive"
            isDisabled={readOnly}
            aria-label={t('teacher.editor.fields.deleteFieldLabel', { name: field.name || t('teacher.editor.fields.untitled') })}
            onPress={() => onDeleteField(field)}
          >
            <Icon name="trash" data-icon="inline-start" />
            {t('teacher.editor.fields.deleteTitle')}
          </Button>
        </section>
      </section>
    );
  }

  return (
    <div className="flex flex-col gap-group pt-related">
      <section className="flex flex-col gap-related" aria-labelledby="bg-title">
        <div className="flex items-center justify-between gap-related">
          <h2 id="bg-title" className={textVariants({ role: 'subheading' })}>{t('teacher.editor.background.title')}</h2>
        </div>
        {bgs.length ? (
          <GridList aria-labelledby="bg-title" selectionMode="none" onAction={() => onSelect({ kind: 'background' })} className="panel-list flex flex-col gap-row">
            <SoundRow
              id="background"
              textValue={t('teacher.editor.background.title')}
              lead={
                <span className="grid size-8 shrink-0 place-items-center rounded-sm bg-foreground/10" aria-hidden="true">
                  <Icon name="music" />
                </span>
              }
              title={bgs.length > 1 ? t('teacher.editor.layers.count', { n: bgs.length }) : count(bgs)}
              sub={bgs.length === 1 && t('teacher.editor.background.volumeShort', { n: Math.round(bgs[0].volume * 100) })}
            />
          </GridList>
        ) : (
          <>
            <AddTile
              label={t('teacher.editor.background.add')}
              onPress={() => onPickSound('background', null)}
              isDisabled={readOnly}
              className={guideClass('add-background')}
            />
            <FieldDescription>{t('teacher.editor.background.required')}</FieldDescription>
          </>
        )}
      </section>

      <section className="flex flex-col gap-related" aria-labelledby="fields-title">
        <div className="flex items-center justify-between gap-related">
          <h2 id="fields-title" className={textVariants({ role: 'subheading' })}>{t('teacher.editor.fields.title')}</h2>
          <Button variant="outline" onPress={onAddField} isDisabled={readOnly}>
            <Icon name="plus" data-icon="inline-start" />
            {t('teacher.editor.fields.add')}
          </Button>
        </div>
        {project.fields.length === 0 ? (
          <FieldDescription>{t('teacher.editor.fields.empty')}</FieldDescription>
        ) : (
          <GridList
            aria-labelledby="fields-title"
            selectionMode="none"
            onAction={(key) => onSelect({ kind: 'field', id: String(key) })}
            className="panel-list flex flex-col gap-row"
          >
            {project.fields.map((f, i) => (
              <SoundRow
                key={f.id}
                id={f.id}
                textValue={fieldName(f)}
                className={`${rowClass}${guide?.guide === 'row' && guide.field === f.id ? ' guide-target' : ''}`}
                // Színlapka a háttérhang ikonjával azonos méretben; alatta röviden, mi van már kész.
                lead={<span className="size-8 shrink-0 rounded-sm bg-(--c)" style={{ '--c': fieldColorVar(i) } as CSSProperties} aria-hidden="true" />}
                title={fieldName(f)}
                menuLabel={t('teacher.editor.layers.actions', { title: fieldName(f) })}
                menu={
                  readOnly
                    ? undefined
                    : [
                        { id: 'delete', label: t('teacher.editor.fields.deleteTitle'), icon: 'trash', destructive: true, onAction: () => onDeleteField(f) },
                      ]
                }
                sub={[
                  f.sounds.length ? t('teacher.editor.layers.soundCount', { n: f.sounds.length }) : '',
                  f.descriptionSound ? t('teacher.editor.voice.label') : '',
                ]
                  .filter(Boolean)
                  .join(' · ')}
                chips={
                  (!f.sounds.length || f.polygons.length === 0) && (
                    <>
                      {!f.sounds.length && <Badge variant="secondary">{t('teacher.editor.fields.noSound')}</Badge>}
                      {f.polygons.length === 0 && <Badge variant="secondary">{t('teacher.editor.fields.noShape')}</Badge>}
                    </>
                  )
                }
              />
            ))}
          </GridList>
        )}
      </section>
    </div>
  );
}
