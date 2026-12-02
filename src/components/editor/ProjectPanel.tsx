import { Item, ItemActions, ItemContent, ItemDescription, ItemMedia } from '@/components/ui/item';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { FieldDescription, FieldError, FieldLegend, FieldSet, FieldTitle } from '@/components/ui/field';
import { TextAreaField, TextInputField } from '@/components/AuthFields';
import { FileTrigger } from 'react-aria-components';
import { assetUrl } from '../../lib/data';
import type { CategoryOption, EditorProject } from '../../lib/editor';
import { t } from '../../lib/i18n';
import { IMAGE_TYPES } from '../../lib/teacher';
import { Icon } from '../Icon';

export type ProjectTextPatch = Partial<Pick<EditorProject, 'title' | 'shortDescription' | 'author'>>;

/** Projekt fül (11c): cím, kép, rövid leírás, alkotó, téma, törlés. */
export function ProjectPanel({
  project,
  categories,
  onChange,
  onCategories,
  onReplaceImage,
  onDelete,
  deleteLocked,
  readOnly = false,
}: {
  project: EditorProject;
  categories: CategoryOption[];
  onChange: (patch: ProjectTextPatch) => void;
  onCategories: (ids: string[]) => void;
  onReplaceImage: (file: File) => Promise<void>;
  onDelete: () => void;
  /** A minta nem törölhető: a gomb látszik, de le van tiltva, indoklással. */
  deleteLocked?: boolean;
  /** Minta: minden mező csak olvasható. */
  readOnly?: boolean;
}) {
  const [replacing, setReplacing] = useState(false);
  const [imageError, setImageError] = useState(false);

  async function replace(file: File | undefined) {
    if (!file || !IMAGE_TYPES.includes(file.type)) return;
    setReplacing(true);
    setImageError(false);
    try {
      await onReplaceImage(file);
    } catch {
      setImageError(true);
    } finally {
      setReplacing(false);
    }
  }

  return (
    <fieldset disabled={readOnly} className="m-0 flex min-w-0 flex-col gap-group border-0 p-0 pt-related">
      <TextInputField id="project-title" label={t('teacher.editor.project.title')} value={project.title} onChange={(title) => onChange({ title })} />

      <div className="flex flex-col gap-row" role="group" aria-labelledby="project-image">
        <FieldTitle id="project-image">
          {t('teacher.editor.project.image')}
        </FieldTitle>
        <Item variant="muted">
          <ItemMedia variant="preview">
            <img src={assetUrl(project.imagePath)} alt="" />
          </ItemMedia>
          <ItemContent>
            <ItemDescription>{t('teacher.editor.project.imageSize', { w: project.imageWidth, h: project.imageHeight })}</ItemDescription>
          </ItemContent>
          <ItemActions>
          <FileTrigger acceptedFileTypes={IMAGE_TYPES} onSelect={(files) => void replace(files?.[0])}>
            <Button variant="outline" isDisabled={replacing}>
              {replacing && <Spinner data-icon="inline-start" />}
              {t('teacher.editor.project.replaceImage')}
            </Button>
          </FileTrigger>
          </ItemActions>
        </Item>
        <FieldDescription>{t('teacher.editor.project.replaceHelp')}</FieldDescription>
        {imageError && (
          <FieldError>
            {t('teacher.editor.project.imageError')}
          </FieldError>
        )}
      </div>

      <TextAreaField
        id="project-short-description"
        label={t('teacher.editor.project.shortDescription')}
        value={project.shortDescription}
        onChange={(shortDescription) => onChange({ shortDescription })}
        description={t('teacher.editor.project.shortDescriptionHelp')}
      />

      <TextInputField
        label={t('teacher.editor.project.author')}
        value={project.author}
        onChange={(author) => onChange({ author })}
        description={t('teacher.editor.project.authorHelp')}
      />

      <FieldSet>
        <FieldLegend>{t('teacher.editor.project.themes')}</FieldLegend>
        <ToggleGroup
          aria-label={t('teacher.editor.project.themes')}
          selectionMode="multiple"
          variant="outline"
          size="sm"
          className="flex-wrap"
          isDisabled={readOnly}
          selectedKeys={new Set(project.categories)}
          onSelectionChange={(keys) => onCategories([...keys].map(String))}
        >
          {categories.map((c) => (
            <ToggleGroupItem key={c.id} id={c.id}>
              {c.icon && <Icon name={c.icon} data-icon="inline-start" />}
              {c.label}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
        <FieldDescription>{t('teacher.editor.project.themesHelp')}</FieldDescription>
      </FieldSet>

      {/* Törlés mindig a panel végén (projekt, hangmező): cím és magyarázat együtt, alatta a gomb. */}
      <section className="flex flex-col items-start gap-related pt-group" aria-labelledby="project-delete">
        <div className="flex flex-col gap-row">
          <FieldTitle id="project-delete" role="heading" aria-level={2}>
            {t('teacher.editor.project.deleteTitle')}
          </FieldTitle>
          <FieldDescription>{deleteLocked ? t('teacher.projects.sampleLocked') : t('teacher.editor.project.deleteText')}</FieldDescription>
        </div>
        <Button variant="destructive" onPress={onDelete} isDisabled={deleteLocked}>
          {t('teacher.editor.project.deleteButton')}
        </Button>
      </section>
    </fieldset>
  );
}
