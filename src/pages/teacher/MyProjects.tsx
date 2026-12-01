import { textVariants } from '@/components/ui/typography';
import { useEffect, useState } from 'react';
import { Link as AriaLink } from 'react-aria-components';
import { ArrowRight, Plus } from 'lucide-react';
import { Thumb } from '../../components/Thumb';
import { NewProjectModal } from '../../components/NewProjectModal';
import { Button, LinkButton } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Empty, EmptyContent, EmptyHeader, EmptyTitle } from '@/components/ui/empty';
import { loadProject } from '../../lib/editor';
import { practiceSteps, useOnboarding } from '../../lib/onboarding';
import { TeacherLayout } from '../../components/TeacherLayout';
import { assetUrl, type Config } from '../../lib/data';
import { t } from '../../lib/i18n';
import { useSession } from '../../lib/supabase';
import { useMyProjects, type ProjectSummary } from '../../lib/teacher';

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

/** Projektjeim (8). Az „Első lépések” kártya, amíg az onboarding nincs kész. */
export function MyProjects({ config }: { config: Config }) {
  const session = useSession();
  const [projects] = useMyProjects();
  const [creating, setCreating] = useState(false);
  const [onboarding] = useOnboarding();
  const [practiceDone, setPracticeDone] = useState(0);

  // A kártya haladása a gyakorló projekt állapotából.
  const practiceId = onboarding?.practiceProjectId;
  const userId = session?.user.id;
  useEffect(() => {
    if (!practiceId || !userId) return;
    let alive = true;
    void loadProject(practiceId, userId).then((p) => alive && p && setPracticeDone(practiceSteps(p, false).filter(Boolean).length));
    return () => {
      alive = false;
    };
  }, [practiceId, userId]);

  return (
    <TeacherLayout documentTitle={t('teacher.projects.documentTitle')}>
      <div className="flex flex-col gap-8">
        <header className="flex flex-wrap items-end justify-between gap-6">
          <div className="flex max-w-2xl flex-col gap-4">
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
          <Card>
            <CardHeader>
              {/* A címke és a lépésszám egy sorban, a címtől egy fokkal távolabb; cím és leírás szorosan együtt. */}
              <div className="mb-tight flex flex-wrap items-center gap-related">
                <Badge variant="secondary">{t('teacher.onboarding.cardBadge')}</Badge>
                <span className="text-sm text-muted-foreground">
                  {practiceDone
                    ? t('teacher.onboarding.cardProgress', { done: practiceDone, total: config.onboarding.steps })
                    : t('teacher.onboarding.stepsCount', { total: config.onboarding.steps })}
                </span>
              </div>
              <CardTitle>
                <h2>{t('teacher.onboarding.cardTitle')}</h2>
              </CardTitle>
              <CardDescription>{t('teacher.onboarding.cardText')}</CardDescription>
            </CardHeader>
            {/* Üres csík hibának hatna: a haladás az első kész lépéstől látszik. */}
            {practiceDone > 0 && (
              <CardContent>
                <Progress aria-label={t('teacher.onboarding.progressLabel')} value={(practiceDone / config.onboarding.steps) * 100} />
              </CardContent>
            )}
            {/* A gomb a leírás alatt, ugyanabban a kártyában (elválasztó csík nélkül). */}
            <CardContent>
              <LinkButton href={practiceId ? `/szerkeszto/${practiceId}` : '/minta'} variant="outline">
                {practiceId ? t('teacher.onboarding.cardContinue') : t('teacher.onboarding.cardStart')}
                <ArrowRight data-icon="inline-end" aria-hidden="true" />
              </LinkButton>
            </CardContent>
          </Card>
        )}

        {projects.status === 'error' && <p role="alert">{t('teacher.projects.loadError')}</p>}
        {projects.status === 'ready' &&
          (projects.data.length === 0 ? (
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
                <ProjectTile key={p.id} project={p} />
              ))}
            </ul>
          ))}
      </div>

      {session && (
        <NewProjectModal isOpen={creating} onOpenChange={setCreating} userId={session.user.id} maxMb={config.upload.imageMaxMb} />
      )}
    </TeacherLayout>
  );
}

function ProjectTile({ project }: { project: ProjectSummary }) {
  const title = project.title || t('teacher.projects.untitled');
  return (
    <li>
      <Card className="relative h-full">
        <CardContent>
          <Thumb src={project.imagePath ? assetUrl(project.imagePath) : null} />
        </CardContent>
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
          <CardDescription>
            {t('teacher.projects.fieldCount', { count: project.fieldCount })} · {timeAgo(project.updatedAt)}
          </CardDescription>
        </CardHeader>
        <CardFooter className="mt-auto flex-wrap gap-2">
          <Badge variant={project.visibility === 'gallery' ? 'default' : 'secondary'}>
            {t(`teacher.projects.visibility.${project.visibility}`)}
          </Badge>
          {project.isPractice && <Badge variant="outline">{t('teacher.projects.sample')}</Badge>}
        </CardFooter>
      </Card>
    </li>
  );
}
