import { useEffect, useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router';
import { Upload } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';
import { FieldGroup } from '@/components/ui/field';
import { Dialog, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { DropZone, FileTrigger, type DropZoneProps, type FileDropItem } from 'react-aria-components';
import { t } from '../lib/i18n';
import { createProject, IMAGE_TYPES } from '../lib/teacher';
import { FormError, TextInputField } from './AuthFields';

type DropEvent = Parameters<NonNullable<DropZoneProps['onDrop']>>[0];
type Errors = { image?: string; title?: string; form?: string };

export function NewProjectModal({
  isOpen,
  onOpenChange,
  userId,
  maxMb,
}: {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  userId: string;
  maxMb: number;
}) {
  const navigate = useNavigate();
  const [picked, setPicked] = useState<{ file: File; url: string } | null>(null);
  const file = picked?.file ?? null;
  const preview = picked?.url ?? null;
  const [title, setTitle] = useState('');
  const [errors, setErrors] = useState<Errors>({});
  const [pending, setPending] = useState(false);

  // Az előnézet URL-jét bezáráskor felszabadítjuk.
  useEffect(() => () => void (picked && URL.revokeObjectURL(picked.url)), [picked]);

  function imageError(f: File): string | undefined {
    if (!IMAGE_TYPES.includes(f.type)) return t('teacher.newProject.errors.imageType');
    if (f.size > maxMb * 1024 * 1024) return t('teacher.newProject.errors.imageSize', { mb: maxMb });
  }

  function pick(f: File | undefined) {
    if (!f) return;
    const error = imageError(f);
    setErrors((e) => ({ ...e, image: error }));
    if (!error) setPicked({ file: f, url: URL.createObjectURL(f) });
  }

  async function onDrop(e: DropEvent) {
    const item = e.items.find((i): i is FileDropItem => i.kind === 'file');
    if (item) pick(await item.getFile());
  }

  async function submit(e: FormEvent) {
    e.preventDefault();
    const next: Errors = {
      image: file ? undefined : t('teacher.newProject.errors.imageRequired'),
      title: title.trim() ? undefined : t('teacher.newProject.errors.titleRequired'),
    };
    setErrors(next);
    if (next.image || next.title || !file) {
      requestAnimationFrame(() =>
        document.querySelector<HTMLElement>('.new-project [aria-invalid="true"], .new-project .dropzone-browse')?.focus(),
      );
      return;
    }
    setPending(true);
    try {
      const id = await createProject(userId, file, title);
      navigate(`/szerkeszto/${id}`);
    } catch {
      setErrors({ form: t('teacher.newProject.errors.generic') });
      setPending(false);
    }
  }

  return (
    <Dialog isOpen={isOpen} onOpenChange={onOpenChange} className="new-project sm:max-w-2xl" aria-describedby="new-project-desc">
      <DialogHeader>
        <DialogTitle>{t('teacher.newProject.title')}</DialogTitle>
        <DialogDescription id="new-project-desc">{t('teacher.newProject.subtitle')}</DialogDescription>
      </DialogHeader>
      <form onSubmit={submit} noValidate className="flex flex-col gap-6">
        <div className="flex flex-col gap-2">
          <DropZone
            className="flex min-h-56 flex-col items-center justify-center gap-4 rounded-lg border-2 border-dashed border-foreground/40 bg-card p-6 text-center outline-none data-drop-target:border-accent data-drop-target:bg-accent/10 data-focus-visible:ring-4 data-focus-visible:ring-ring/25"
            getDropOperation={(types) => (IMAGE_TYPES.some((type) => types.has(type)) ? 'copy' : 'cancel')}
            onDrop={onDrop}
            aria-label={t('teacher.newProject.drop')}
          >
            {preview ? (
              <img src={preview} alt="" className="max-h-48 rounded-sm object-contain" />
            ) : (
              <>
                <Upload aria-hidden="true" className="size-8" />
                <p className="text-lg">
                  <strong>{t('teacher.newProject.drop')}</strong>
                  {t('teacher.newProject.or')}
                </p>
              </>
            )}
            <FileTrigger acceptedFileTypes={IMAGE_TYPES} onSelect={(files) => pick(files?.[0])}>
              <Button variant="outline" className="dropzone-browse" aria-describedby="image-help image-error">
                {preview ? t('teacher.newProject.change') : t('teacher.newProject.browse')}
              </Button>
            </FileTrigger>
            <p id="image-help" className="text-base text-muted-foreground">
              {file ? file.name : t('teacher.newProject.fileHelp', { mb: maxMb })}
            </p>
          </DropZone>
          <p id="image-error" className="text-base font-medium text-destructive" role={errors.image ? 'alert' : undefined}>
            {errors.image}
          </p>
        </div>
        <FieldGroup>
          <TextInputField
            label={t('teacher.newProject.titleLabel')}
            placeholder={t('teacher.newProject.titlePlaceholder')}
            value={title}
            onChange={(v) => {
              setTitle(v);
              setErrors((e) => ({ ...e, title: undefined }));
            }}
            error={errors.title}
          />
        </FieldGroup>
        <p className="text-base text-muted-foreground">{t('teacher.newProject.privateNote')}</p>
        {errors.form && <FormError message={errors.form} />}
        <DialogFooter>
          <Button variant="outline" slot="close">
            {t('teacher.newProject.cancel')}
          </Button>
          <Button type="submit" isDisabled={pending}>
            {pending && <Spinner data-icon="inline-start" />}
            {t('teacher.newProject.create')}
          </Button>
        </DialogFooter>
      </form>
    </Dialog>
  );
}
