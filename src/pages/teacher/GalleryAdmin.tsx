import { useEffect, useState, type ReactNode } from 'react';
import { Link as AriaLink } from 'react-aria-components';
import { CircleAlert } from 'lucide-react';
import {
  AlertDialog,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Empty, EmptyDescription } from '@/components/ui/empty';
import { Alert, AlertTitle } from '@/components/ui/alert';
import { Dialog, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { FieldLabel } from '@/components/ui/field';
import { TextAreaField } from '../../components/AuthFields';
import { EMPTY, H2, SECTION } from './adminStyles';
import { Thumb } from '../../components/Thumb';
import {
  approveGallery,
  deleteProjectAsAdmin,
  rejectGallery,
  moderationReason,
  removeFromGallery,
  restoreToGallery,
  setCategoriesAsAdmin,
  useAdminGallery,
  type AdminProject,
} from '../../lib/admin';
import { assetUrl, useConfig } from '../../lib/data';
import { loadCategories, type CategoryOption } from '../../lib/editor';
import { t } from '../../lib/i18n';

type DialogKind = 'remove' | 'reject' | 'delete' | 'categories';
type Dialog = { kind: DialogKind; project: AdminProject } | null;

/** Admin, Galéria fül: a galéria képei és a levett képek; levétel okkal, visszatétel, végleges törlés, kategóriák javítása. */
export function GalleryAdminPanel() {
  const [projects, reload] = useAdminGallery();
  const [categories, setCategories] = useState<CategoryOption[]>([]);
  const [dialog, setDialog] = useState<Dialog>(null);
  const [reason, setReason] = useState('');
  const [reasonMissing, setReasonMissing] = useState(false);
  // Az Első lépések mintaprojektje nem törölhető.
  const sampleId = useConfig()?.onboarding.sampleProjectId;
  const [picked, setPicked] = useState<string[]>([]);
  const [pending, setPending] = useState(false);
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    void loadCategories()
      .then(setCategories)
      .catch(() => undefined);
  }, []);

  const label = (id: string) => categories.find((c) => c.id === id)?.label ?? id;
  const title = (p: AdminProject) => p.title || t('teacher.projects.untitled');

  function open(kind: DialogKind, project: AdminProject) {
    setError('');
    setReason('');
    setReasonMissing(false);
    setPicked(project.categories);
    setDialog({ kind, project });
  }

  async function run(action: () => Promise<void>, done: string, failed: string) {
    setPending(true);
    setError('');
    try {
      await action();
      setDialog(null);
      setStatus(done);
      reload();
    } catch {
      setError(failed);
    } finally {
      setPending(false);
    }
  }

  const list = projects.status === 'ready' ? projects.data : [];
  const review = list.filter((p) => p.visibility === 'review');
  const live = list.filter((p) => p.visibility === 'gallery');
  const removed = list.filter((p) => p.visibility === 'link');
  const grid = 'grid gap-6 sm:grid-cols-2 xl:grid-cols-3';
  const busyButton = (label: string) => (
    <>
      {pending && <Spinner data-icon="inline-start" />}
      {label}
    </>
  );

  return (
    <>
      <p className="max-w-3xl text-lg text-muted-foreground">{t('admin.subtitle')}</p>
      {projects.status === 'error' && <p role="alert">{t('admin.loadError')}</p>}

      {projects.status === 'ready' && (
        <>
          <section className={SECTION} aria-labelledby="admin-review">
            <h2 id="admin-review" className={H2}>
              {t('admin.reviewTitle', { count: review.length })}
            </h2>
            {review.length === 0 ? (
              <Empty className={EMPTY}>
                <EmptyDescription>{t('admin.reviewEmpty')}</EmptyDescription>
              </Empty>
            ) : (
              <ul className={grid}>
                {review.map((p) => (
                  <AdminTile key={p.id} project={p} title={title(p)} label={label}>
                    <Button
                      onPress={() =>
                        void run(
                          () => approveGallery(p.id),
                          t('admin.approved', { title: title(p) }),
                          t('admin.restoreError', { title: title(p) }),
                        )
                      }
                    >
                      {t('admin.approve')}
                    </Button>
                    <Button variant="destructive" onPress={() => open('reject', p)}>
                      {t('admin.reject')}
                    </Button>
                  </AdminTile>
                ))}
              </ul>
            )}
          </section>

          <section className={SECTION} aria-labelledby="admin-live">
            <h2 id="admin-live" className={H2}>
              {t('admin.liveTitle', { count: live.length })}
            </h2>
            {live.length === 0 ? (
              <Empty className={EMPTY}>
                <EmptyDescription>{t('admin.liveEmpty')}</EmptyDescription>
              </Empty>
            ) : (
              <ul className={grid}>
                {live.map((p) => (
                  <AdminTile key={p.id} project={p} title={title(p)} label={label}>
                    <Button variant="outline" onPress={() => open('categories', p)}>
                      {t('admin.categories')}
                    </Button>
                    <Button variant="destructive" onPress={() => open('remove', p)}>
                      {t('admin.remove')}
                    </Button>
                  </AdminTile>
                ))}
              </ul>
            )}
          </section>

          {removed.length > 0 && (
            <section className={SECTION} aria-labelledby="admin-removed">
              <h2 id="admin-removed" className={H2}>
                {t('admin.removedTitle', { count: removed.length })}
              </h2>
              <p className="max-w-3xl text-base text-muted-foreground">{t('admin.removedHelp')}</p>
              <ul className={grid}>
                {removed.map((p) => (
                  <AdminTile key={p.id} project={p} title={title(p)} label={label} note={p.moderationNote}>
                    <Button
                      variant="outline"
                      onPress={() =>
                        void run(
                          () => restoreToGallery(p.id),
                          t('admin.restored', { title: title(p) }),
                          t('admin.restoreError', { title: title(p) }),
                        )
                      }
                    >
                      {t('admin.restore')}
                    </Button>
                    <Button
                      variant="destructive"
                      isDisabled={p.id === sampleId}
                      aria-label={t('admin.deleteLabel', { title: title(p) })}
                      onPress={() => open('delete', p)}
                    >
                      {t('admin.delete')}
                    </Button>
                    {p.id === sampleId && <p className="w-full text-base text-muted-foreground">{t('admin.sampleLocked')}</p>}
                  </AdminTile>
                ))}
              </ul>
              {error && !dialog && <ErrorAlert message={error} />}
            </section>
          )}
        </>
      )}

      <p className="sr-only" role="status">
        {status}
      </p>

      {/* Megerősítés (levétel, visszaküldés, törlés): alertdialog; a kategóriák szerkesztése sima ablak. */}
      <AlertDialog isOpen={dialog !== null && dialog.kind !== 'categories'} onOpenChange={(o) => !o && setDialog(null)}>
        {(dialog?.kind === 'remove' || dialog?.kind === 'reject') && (
          <>
            <AlertDialogHeader>
              <AlertDialogTitle>
                {t(dialog.kind === 'remove' ? 'admin.removeTitle' : 'admin.rejectTitle', { title: title(dialog.project) })}
              </AlertDialogTitle>
              <AlertDialogDescription>{t(dialog.kind === 'remove' ? 'admin.removeText' : 'admin.rejectText')}</AlertDialogDescription>
            </AlertDialogHeader>
            <TextAreaField label={t('admin.reason')} value={reason} onChange={setReason} description={t('admin.reasonHelp')} />
            {error && <ErrorAlert message={error} />}
            <AlertDialogFooter>
              <Button variant="outline" slot="close">
                {t('admin.cancel')}
              </Button>
              <Button
                variant="destructive"
                isDisabled={pending}
                onPress={() =>
                  void run(
                    () => (dialog.kind === 'remove' ? removeFromGallery : rejectGallery)(dialog.project.id, reason),
                    t(dialog.kind === 'remove' ? 'admin.removed' : 'admin.rejected', { title: title(dialog.project) }),
                    t('admin.actionError'),
                  )
                }
              >
                {busyButton(t(dialog.kind === 'remove' ? 'admin.removeConfirm' : 'admin.rejectConfirm'))}
              </Button>
            </AlertDialogFooter>
          </>
        )}
        {dialog?.kind === 'delete' && (
          <>
            <AlertDialogHeader>
              <AlertDialogTitle>{t('admin.deleteTitle', { title: title(dialog.project) })}</AlertDialogTitle>
              <AlertDialogDescription>{t('admin.deleteText')}</AlertDialogDescription>
            </AlertDialogHeader>
            <TextAreaField
              label={t('admin.reason')}
              value={reason}
              onChange={(v) => {
                setReason(v);
                setReasonMissing(false);
              }}
              description={t('admin.deleteReasonHelp')}
              error={reasonMissing ? t('admin.deleteReasonMissing') : undefined}
            />
            {error && <ErrorAlert message={error} />}
            <AlertDialogFooter>
              <Button variant="outline" slot="close">
                {t('admin.cancel')}
              </Button>
              <Button
                variant="destructive"
                isDisabled={pending}
                onPress={() => {
                  if (!reason.trim()) return setReasonMissing(true);
                  void run(
                    () => deleteProjectAsAdmin(dialog.project.id, reason.trim()),
                    t('admin.deleted', { title: title(dialog.project) }),
                    t('admin.actionError'),
                  );
                }}
              >
                {busyButton(t('admin.deleteConfirm'))}
              </Button>
            </AlertDialogFooter>
          </>
        )}
      </AlertDialog>
      <Dialog isOpen={dialog?.kind === 'categories'} onOpenChange={(o) => !o && setDialog(null)}>
        {dialog?.kind === 'categories' && (
          <>
            <DialogHeader>
              <DialogTitle>{t('admin.categoriesTitle', { title: title(dialog.project) })}</DialogTitle>
            </DialogHeader>
            <div className="flex flex-col gap-3">
              <FieldLabel id="admin-categories-label">{t('teacher.editor.project.themes')}</FieldLabel>
              <ToggleGroup
                aria-labelledby="admin-categories-label"
                selectionMode="multiple"
                selectedKeys={new Set(picked)}
                onSelectionChange={(keys) => setPicked([...keys].map(String))}
                variant="outline"
                className="flex-wrap gap-2"
              >
                {categories.map((c) => (
                  <ToggleGroupItem key={c.id} id={c.id}>
                    {c.label}
                  </ToggleGroupItem>
                ))}
              </ToggleGroup>
            </div>
            {error && <ErrorAlert message={error} />}
            <DialogFooter>
              <Button variant="outline" slot="close">
                {t('admin.cancel')}
              </Button>
              <Button
                isDisabled={pending}
                onPress={() =>
                  void run(
                    () => setCategoriesAsAdmin(dialog.project.id, picked),
                    t('admin.categoriesSaved', { title: title(dialog.project) }),
                    t('admin.actionError'),
                  )
                }
              >
                {busyButton(t('admin.save'))}
              </Button>
            </DialogFooter>
          </>
        )}
      </Dialog>
    </>
  );
}

export function ErrorAlert({ message }: { message: string }) {
  return (
    <Alert variant="destructive" role="alert">
      <CircleAlert aria-hidden="true" />
      <AlertTitle>{message}</AlertTitle>
    </Alert>
  );
}

function AdminTile({
  project,
  title,
  label,
  note,
  children,
}: {
  project: AdminProject;
  title: string;
  label: (id: string) => string;
  note?: string | null;
  children: ReactNode;
}) {
  return (
    <li>
      <Card className="h-full">
        <CardContent>
          <Thumb src={project.imagePath ? assetUrl(project.imagePath) : null} />
        </CardContent>
        <CardHeader>
          <CardTitle>
            <h3>
              <AriaLink
                href={`/kep/${project.id}`}
                target="_blank"
                rel="noreferrer"
                className="rounded-sm underline-offset-4 outline-none hover:underline focus-visible:ring-4 focus-visible:ring-ring/25"
              >
                {title}
                <span className="sr-only"> {t('teacher.nav.newTab')}</span>
              </AriaLink>
            </h3>
          </CardTitle>
          <CardDescription>
            {project.ownerName || project.ownerEmail
              ? t('admin.owner', { name: project.ownerName || project.ownerEmail || '' })
              : t('admin.sample')}
            {' · '}
            {t('teacher.projects.fieldCount', { count: project.fieldCount })}
          </CardDescription>
          {moderationReason(note) && <p className="text-base">{t('admin.reasonShown', { reason: moderationReason(note)! })}</p>}
        </CardHeader>
        {project.categories.length > 0 && (
          <CardContent className="flex flex-wrap gap-2">
            {project.categories.map((c) => (
              <Badge key={c} variant="secondary">
                {label(c)}
              </Badge>
            ))}
          </CardContent>
        )}
        <CardFooter className="mt-auto flex-wrap gap-2">{children}</CardFooter>
      </Card>
    </li>
  );
}
