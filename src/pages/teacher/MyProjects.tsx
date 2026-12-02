import { textVariants } from '@/components/ui/typography';
import { useEffect, useState } from 'react';
import { Link as AriaLink } from 'react-aria-components';
import { ArrowRight, Plus } from 'lucide-react';
import { Thumb } from '../../components/Thumb';
import { NewProjectModal } from '../../components/NewProjectModal';
import { Button, LinkButton } from '@/components/ui/button';
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { DropdownMenu, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Empty, EmptyContent, EmptyHeader, EmptyTitle } from '@/components/ui/empty';
import { deleteProject, loadProject, type EditorProject } from '../../lib/editor';
import { Icon } from '../../components/Icon';
import { TOUR_STEPS, tourSteps, useOnboarding } from '../../lib/onboarding';
import { TeacherLayout } from '../../components/TeacherLayout';
import { assetUrl, type Config } from '../../lib/data';
import { t } from '../../lib/i18n';
import { useSession } from '../../lib/supabase';
import { useMyProjects, type ProjectSummary } from '../../lib/teacher';

/** A kártya képe: a kis kép, ha van, különben a teljes kép. */
function cardImage(project: { thumbPath: string | null; imagePath: string | null }): string | null {
  const path = project.thumbPath ?? project.imagePath;
  return path ? assetUrl(path) : null;
}

function timeAgo(iso: string): string {
  const minutes = Math.floor((Date.now() - new Date(iso).getTime()) / 60000);
  if (minutes < 1) return t('teacher.time.now');
  if (minutes < 60) return t('teacher.time.minutes', { n: minutes });
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return t('teacher.time.hours', { n: hours });
  const days = Math.floor(hours / 24);
  if (days < 7) return t('teacher.time.days', { n: days });
  return new Date(iso).toLocaleDateString('hu-HU', { year: 'numeric', month: 'short', day: 'numeric' });
}

/** Projektjeim (8). Az „Első lépések” kártya, amíg a túra nincs kész: új projekttel indít, vagy a túra projektjét folytatja. */
export function MyProjects({ config }: { config: Config }) {
  const session = useSession();
  const [projects, reloadProjects] = useMyProjects();
  const [creating, setCreating] = useState(false);
  const [deleting, setDeleting] = useState<ProjectSummary | null>(null);
  const [onboarding] = useOnboarding();
  const [practiceDone, setPracticeDone] = useState(0);

  // A kártya haladása a túra projektjének állapotából (ha már elkezdte).
  const practiceId = onboarding?.tourProjectId;
  const userId = session?.user.id;
  // A kártya háttere a túra projektjének képe (amíg nincs, a mintáé).
  const [practiceImage, setPracticeImage] = useState<string | null>(null);
  const sampleId = config.onboarding.sampleProjectId;
  // A minta (döntés 2026-12-02: a Róka): üres listánál ezt látja az új pedagógus, csak olvasható nézetben nyílik.
  const [sample, setSample] = useState<EditorProject | null>(null);
  useEffect(() => {
    if (!sampleId || !userId) return;
    let alive = true;
    void loadProject(sampleId, userId).then((p) => alive && setSample(p));
    return () => {
      alive = false;
    };
  }, [sampleId, userId]);
  useEffect(() => {
    const id = practiceId ?? sampleId;
    if (!id || !userId) return;
    let alive = true;
    void loadProject(id, userId).then((p) => {
      if (!alive || !p) return;
      setPracticeImage(p.thumbPath || p.imagePath || null);
      if (practiceId) setPracticeDone(tourSteps(p).filter(Boolean).length);
    });
    return () => {
      alive = false;
    };
  }, [practiceId, sampleId, userId]);

  async function removeProject() {
    if (!deleting) return;
    const id = deleting.id;
    setDeleting(null);
    await deleteProject(id).catch(() => undefined);
    reloadProjects();
  }

  return (
    <TeacherLayout documentTitle={t('teacher.projects.documentTitle')}>
      <div className="flex flex-col gap-group">
        <header data-page-header className="md:min-h-(--page-head-h) flex flex-wrap items-center justify-between gap-related">
          <div className="flex max-w-2xl flex-col gap-tight">
            <h1 className={textVariants({ role: 'title' })}>
              {t('teacher.projects.title')}
            </h1>
            <p className="text-lg text-muted-foreground">{t('teacher.projects.subtitle')}</p>
          </div>
          {/* Az oldal egyetlen fő gombja. */}
          <Button size="lg" onPress={() => setCreating(true)}>
            <Plus data-icon="inline-start" aria-hidden="true" />
            {t('teacher.projects.newProject')}
          </Button>
        </header>

        {onboarding && !onboarding.done && (
          <Card cover={Boolean(practiceImage)}>
            {/* Kép, fátyol, tartalom egy rácscellában; a 70%-os fátyol a kép legvilágosabb pontján is 5,75:1-et ad a világos szövegnek. */}
            {practiceImage && (
              <>
                <img src={assetUrl(practiceImage)} alt="" className="h-0 min-h-full w-full object-cover contrast-125" />
                <span aria-hidden="true" className="relative bg-background/70" />
              </>
            )}
            {/* Széles képernyőn balra a szöveg és a haladás, jobbra középen a gomb; keskenyen a gomb a szöveg alatt. */}
            <div className="relative flex flex-col gap-(--card-spacing) py-(--card-spacing) sm:flex-row sm:items-center">
            <div className="flex min-w-0 flex-1 flex-col gap-(--card-spacing)">
            <CardHeader>
              {/* A címke és a lépésszám egy sorban, a címtől egy fokkal távolabb; cím és leírás szorosan együtt. */}
              <div className="mb-tight flex flex-wrap items-center justify-between gap-related">
                <Badge variant="secondary">{t('teacher.onboarding.cardBadge')}</Badge>
                {practiceDone > 0 && (
                  <span className="text-sm text-muted-foreground group-data-cover/card:text-foreground">
                    {t('teacher.onboarding.progress', { done: practiceDone, total: TOUR_STEPS - 1 })}
                  </span>
                )}
              </div>
              <CardTitle>
                <h2>{t('teacher.onboarding.cardTitle')}</h2>
              </CardTitle>
              <CardDescription>{t('teacher.onboarding.cardText')}</CardDescription>
            </CardHeader>
            {/* Üres csík hibának hatna: a haladás az első kész lépéstől látszik. */}
            {practiceDone > 0 && (
              <CardContent>
                <Progress aria-label={t('teacher.onboarding.progressLabel')} value={(practiceDone / (TOUR_STEPS - 1)) * 100} />
              </CardContent>
            )}
            </div>
            <CardContent className="shrink-0">
              {/* Elkezdett túra: vissza a projektjéhez; különben új projekt, és a szerkesztőben indul a túra. */}
              {practiceId ? (
                <LinkButton href={`/szerkeszto/${practiceId}`} variant="outline">
                  {t('teacher.onboarding.cardContinue')}
                  <ArrowRight data-icon="inline-end" aria-hidden="true" />
                </LinkButton>
              ) : (
                <Button variant="outline" onPress={() => setCreating(true)}>
                  {t('teacher.onboarding.cardStart')}
                  <ArrowRight data-icon="inline-end" aria-hidden="true" />
                </Button>
              )}
            </CardContent>
            </div>
          </Card>
        )}

        {projects.status === 'error' && <p role="alert">{t('teacher.projects.loadError')}</p>}
        {projects.status === 'ready' &&
          (projects.data.length === 0 && sample ? (
            // Üres lista helyett a minta: egy kész hangos kép, amit megnézhet, mielőtt az elsőt elkezdi.
            <div className="flex flex-col gap-related">
              <p className="text-muted-foreground">{t('teacher.projects.emptySample')}</p>
              <ul className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3" aria-label={t('teacher.projects.listLabel')}>
                <SampleTile project={sample} />
              </ul>
            </div>
          ) : projects.data.length === 0 ? (
            <Empty>
              <EmptyHeader>
                <EmptyTitle>{t('teacher.projects.empty')}</EmptyTitle>
              </EmptyHeader>
              <EmptyContent>
                {/* Az oldal fő gombja a fejlécben van; itt ugyanaz a lépés keretes gombként (egy nézetben egy fő gomb). */}
                <Button variant="outline" onPress={() => setCreating(true)}>
                  <Plus data-icon="inline-start" aria-hidden="true" />
                  {t('teacher.projects.newProject')}
                </Button>
              </EmptyContent>
            </Empty>
          ) : (
            <ul className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3" aria-label={t('teacher.projects.listLabel')}>
              {projects.data.map((p) => (
                <ProjectTile key={p.id} project={p} isSample={p.id === sampleId} onDelete={() => setDeleting(p)} />
              ))}
            </ul>
          ))}
      </div>

      <AlertDialog isOpen={deleting !== null} onOpenChange={(open) => !open && setDeleting(null)} size="sm">
        <AlertDialogHeader>
          <AlertDialogTitle>{t('teacher.editor.project.deleteConfirmTitle')}</AlertDialogTitle>
          <AlertDialogDescription>
            {t('teacher.editor.project.deleteConfirmText', { title: deleting?.title || t('teacher.projects.untitled') })}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>{t('teacher.editor.project.cancel')}</AlertDialogCancel>
          <AlertDialogAction variant="destructive" onPress={() => void removeProject()}>
            {t('teacher.editor.project.deleteConfirm')}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialog>

      {session && (
        <NewProjectModal isOpen={creating} onOpenChange={setCreating} userId={session.user.id} maxMb={config.upload.imageMaxMb} />
      )}
    </TeacherLayout>
  );
}

/** A minta kártyája az üres listában: a csak olvasható minta nézetet nyitja, műveletek nélkül. */
function SampleTile({ project }: { project: EditorProject }) {
  return (
    <li>
      <Card className="relative h-full">
        <Thumb src={cardImage(project)} />
        <CardHeader>
          <CardTitle>
            <h2>
              <AriaLink
                href="/minta"
                className="outline-none after:absolute after:inset-0 after:content-['']"
                aria-label={t('teacher.projects.sampleOpen', { title: project.title })}
              >
                {project.title}
              </AriaLink>
            </h2>
          </CardTitle>
          <CardDescription className="col-span-2 mt-tight flex flex-wrap items-center justify-between gap-x-tight gap-y-row">
            <Badge variant="secondary">{t('teacher.projects.sampleBadge')}</Badge>
            <span>{t('teacher.projects.fieldCount', { count: project.fields.length })}</span>
          </CardDescription>
        </CardHeader>
      </Card>
    </li>
  );
}

function ProjectTile({ project, isSample, onDelete }: { project: ProjectSummary; isSample: boolean; onDelete: () => void }) {
  const title = project.title || t('teacher.projects.untitled');
  return (
    <li>
      {/* A kép a kártya első eleme, így a kártya széléig ér (gyári Card képes minta). */}
      <Card className="relative h-full">
        <Thumb src={cardImage(project)} />
        <CardHeader>
          <CardTitle>
            <h2>
              {/* Az egész kártya egy link a szerkesztőbe. */}
              <AriaLink
                href={`/szerkeszto/${project.id}`}
                className="outline-none after:absolute after:inset-0 after:content-['']"
                aria-label={t('teacher.projects.editLabel', { title })}
              >
                {title}
              </AriaLink>
            </h2>
          </CardTitle>
          {/* Címke balra, az információ jobbra. A címkesor külön sor, nem a cím saját szövege: row (snug + tight = 12). */}
          <CardDescription className="col-span-2 mt-tight flex flex-wrap items-center justify-between gap-x-tight gap-y-row">
            <span className="flex flex-wrap gap-tight">
              <Badge variant={project.visibility === 'gallery' ? 'default' : 'secondary'}>
                {t(`teacher.projects.visibility.${project.visibility}`)}
              </Badge>
              {project.isPractice && <Badge variant="outline">{t('teacher.projects.sample')}</Badge>}
            </span>
            <span>
              {t('teacher.projects.fieldCount', { count: project.fieldCount })} · {timeAgo(project.updatedAt)}
            </span>
          </CardDescription>
          {/* A menü a kártya linkje fölött marad kattintható; csak a cím sorában áll, az info sora teljes széles.
              A 48 px-es gomb 16 px-es ikonja körül (48 − 16) / 2 = 16 px van: ennyivel lóg ki, így nem növeli a sort,
              és a pontok jobb széle az info jobb szélével egy vonalban áll. */}
          <CardAction className="relative row-span-1 -my-related -mr-related self-center">
            <DropdownMenuTrigger>
              <Button size="icon" variant="ghost" aria-label={t('teacher.editor.layers.actions', { title })}>
                <Icon name="more" />
              </Button>
              {/* A minta nem törölhető: a pont látszik, letiltva, alatta az ok. */}
              <DropdownMenu placement="bottom end" disabledKeys={isSample ? ['delete'] : []}>
                <DropdownMenuItem id="delete" textValue={t('teacher.editor.project.deleteTitle')} variant="destructive" onAction={onDelete}>
                  <Icon name="trash" />
                  <span className="flex flex-col">
                    {t('teacher.editor.project.deleteTitle')}
                    {isSample && <span className="text-sm text-muted-foreground">{t('teacher.projects.sampleLocked')}</span>}
                  </span>
                </DropdownMenuItem>
              </DropdownMenu>
            </DropdownMenuTrigger>
          </CardAction>
        </CardHeader>
      </Card>
    </li>
  );
}
