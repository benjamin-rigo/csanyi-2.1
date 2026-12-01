import { useState, type CSSProperties } from 'react';
import { CircleAlert, Info } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { TextLink } from '@/components/ui/text-link';
import { TextInputField } from '@/components/AuthFields';
import { projectMissing, type EditorProject, type Missing, type Visibility } from '../../lib/editor';
import { moderationReason } from '../../lib/admin';
import { fieldColorVar } from './DrawingCanvas';
import { t } from '../../lib/i18n';
import { Icon } from '../Icon';

/** A gyerek oldali képnézet címe: ugyanez nyílik meg a galériából is (döntésnapló). */
export function shareUrl(projectId: string): string {
  return new URL(`${import.meta.env.BASE_URL}kep/${projectId}`, window.location.origin).href;
}

const OPTIONS: { value: Visibility; icon: string }[] = [
  { value: 'private', icon: 'lock' },
  { value: 'link', icon: 'link' },
  { value: 'gallery', icon: 'globe' },
];

/** Megosztás fül (13): ki láthatja, mi hiányzik a galériához, a link. */
export function SharePanel({
  project,
  onVisibility,
  onGoToMissing,
  error,
  readOnly = false,
}: {
  project: EditorProject;
  onVisibility: (v: Visibility) => void;
  onGoToMissing: (m: Missing) => void;
  error: boolean;
  /** Minta: a megosztás nem módosítható. */
  readOnly?: boolean;
}) {
  const [copied, setCopied] = useState(false);
  const missing = projectMissing(project);
  const url = shareUrl(project.id);
  const projectItems = missing.filter((m) => m.kind === 'image' || m.kind === 'title' || m.kind === 'shortDescription');
  const soundItems = missing.filter((m) => m.kind === 'background' || m.kind === 'fields');
  type FieldKind = Extract<Missing, { fieldId: string }>['kind'];
  const byField = project.fields
    .map((field, index) => ({
      field,
      index,
      kinds: missing.flatMap((m) => ('fieldId' in m && m.fieldId === field.id ? [m.kind as FieldKind] : [])),
    }))
    .filter((x) => x.kinds.length > 0);

  async function copy() {
    await navigator.clipboard.writeText(url);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  }

  return (
    <fieldset disabled={readOnly} className="plain-fieldset panel-sections">
      <RadioGroup value={project.visibility === 'review' ? 'gallery' : project.visibility} onChange={(v) => onVisibility(v as Visibility)} className="share-options">
        <Label>{t('teacher.editor.share.title')}</Label>
        {OPTIONS.map(({ value, icon }) => (
          // A galéria letiltva látszik, amíg valami hiányzik (döntésnapló); a hiányzó tételek alatta.
          <div key={value} className="flex items-start gap-3">
            <RadioGroupItem
              value={value}
              isDisabled={value === 'gallery' && missing.length > 0}
              aria-labelledby={`share-${value}`}
              aria-describedby={[`share-${value}-help`, value === 'gallery' && missing.length > 0 ? 'share-missing' : ''].filter(Boolean).join(' ')}
            />
            <div className="flex flex-col gap-1">
              <span id={`share-${value}`} className="flex items-center gap-2 font-medium">
                <Icon name={icon} />
                {t(`teacher.editor.share.${value}`)}
              </span>
              <span id={`share-${value}-help`} className="text-sm text-muted-foreground">
                {t(`teacher.editor.share.${value}Help`)}
              </span>
            </div>
          </div>
        ))}
      </RadioGroup>

      {project.visibility === 'review' && (
        <Alert role="status">
          <Info />
          <AlertTitle>{t('teacher.editor.share.reviewTitle')}</AlertTitle>
          <AlertDescription>{t('teacher.editor.share.reviewText')}</AlertDescription>
        </Alert>
      )}

      {project.moderationNote && project.visibility !== 'gallery' && project.visibility !== 'review' && (
        <Alert role="status">
          <CircleAlert />
          <AlertTitle>{t('teacher.editor.share.moderated')}</AlertTitle>
          <AlertDescription>
              {moderationReason(project.moderationNote)
                ? t('teacher.editor.share.moderatedReason', { reason: moderationReason(project.moderationNote)! })
                : t('teacher.editor.share.moderatedNoReason')}
          </AlertDescription>
        </Alert>
      )}

      {missing.length > 0 && (
        <Alert role="status" id="share-missing">
          <CircleAlert />
          <AlertTitle>{t('teacher.editor.share.notReady')}</AlertTitle>
          <AlertDescription>
            {/* Fülek szerint csoportosítva, hangmezőnként egy sor: mi hiányzik belőle (ne ismétlődjön ugyanaz a név). */}
            {projectItems.length > 0 && (
              <div className="missing-group">
                <p className="missing-group-title">{t('teacher.editor.share.groupProject')}</p>
                <ul className="missing-list">
                  {projectItems.map((m) => (
                    <li key={m.kind}>
                      <TextLink onPress={() => onGoToMissing(m)}>{t(`teacher.editor.share.missing.${m.kind}`)}</TextLink>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {(soundItems.length > 0 || byField.length > 0) && (
              <div className="missing-group">
                <p className="missing-group-title">{t('teacher.editor.share.groupSounds')}</p>
                <ul className="missing-list">
                  {soundItems.map((m) => (
                    <li key={m.kind}>
                      <TextLink onPress={() => onGoToMissing(m)}>{t(`teacher.editor.share.missing.${m.kind}`)}</TextLink>
                    </li>
                  ))}
                  {byField.map(({ field, index, kinds }) => (
                    <li key={field.id} className="missing-field">
                      <span className="field-swatch" style={{ '--c': fieldColorVar(index) } as CSSProperties} aria-hidden="true" />
                      <span className="missing-field-text">
                        <TextLink onPress={() => onGoToMissing({ kind: kinds[0], fieldId: field.id })}>
                          {field.name.trim() || t('teacher.editor.share.untitledField', { n: index + 1 })}
                        </TextLink>
                        <span className="panel-help">
                          {t('teacher.editor.share.fieldMissing', { items: kinds.map((k) => t(`teacher.editor.share.missing.${k}`)).join(', ') })}
                        </span>
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </AlertDescription>
        </Alert>
      )}

      {error && (
        <p className="field-error-text" role="alert">
          {t('teacher.editor.share.saveError')}
        </p>
      )}

      <div className="panel-field">
        <TextInputField
          label={t('teacher.editor.share.linkLabel')}
          value={url}
          onChange={() => {}}
          isReadOnly
          description={
            project.visibility === 'private'
              ? t('teacher.editor.share.linkHelpPrivate')
              : project.visibility === 'link' || project.visibility === 'review'
                ? t('teacher.editor.share.linkHelpLink')
                : t('teacher.editor.share.linkHelpGallery')
          }
          labelAction={
            <Button size="sm" variant="outline" onPress={() => void copy()}>
              {copied ? t('teacher.editor.share.copied') : t('teacher.editor.share.copy')}
            </Button>
          }
        />
        <p className="sr-only" role="status">
          {copied ? t('teacher.editor.share.copied') : ''}
        </p>
      </div>
    </fieldset>
  );
}
