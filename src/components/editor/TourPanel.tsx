import { textVariants } from '@/components/ui/typography';
import { useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { cn } from '@/lib/utils';
import { t, tList } from '../../lib/i18n';
import { TOUR_STEPS } from '../../lib/onboarding';
import { Icon } from '../Icon';

type Step = { title: string; text: string; tip?: string };

/**
 * Onboarding-túra (döntés 2026-12-02, V2): lépéslista a szerkesztő paneljének tetején. A lépések maguktól teljesülnek,
 * amikor a pedagógus megcsinálja őket; a mostani lépés kinyitva, a hozzá tartozó elem a szerkesztőben kiemelést kap.
 * Felolvasó: a lista sorrendben olvasható, az új lépést egy állapotsor bemondja; a fókusz nem mozdul.
 */
export function TourPanel({
  steps,
  onStart,
  onHide,
  onShare,
  onFinish,
}: {
  steps: boolean[];
  onStart: () => void;
  onHide: () => void;
  onShare: () => void;
  onFinish: () => void;
}) {
  const content = tList<Step>('teacher.onboarding.steps');
  const done = steps.filter(Boolean).length;
  const finished = steps.every(Boolean);
  const current = finished ? TOUR_STEPS - 1 : steps.findIndex((s) => !s);
  const later = TOUR_STEPS - current - 2;
  const step = content[current];

  // Új lépésnél a kiemelt elem a látható részre görgetődik (a panel alja is lehet); a fókusz nem mozdul.
  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
      document.querySelector('.guide-target')?.scrollIntoView({ block: 'nearest', behavior: reduce ? 'auto' : 'smooth' });
    });
    return () => cancelAnimationFrame(frame);
  }, [current]);

  return (
    <section aria-labelledby="tour-title" className="flex flex-col gap-row rounded-xl bg-raised p-related">
      <div className="flex items-baseline justify-between gap-related">
        <h2 id="tour-title" className={textVariants({ role: 'subheading' })}>
          {t('teacher.onboarding.label')}
        </h2>
        <span className="text-sm text-muted-foreground">{t('teacher.onboarding.progress', { done, total: TOUR_STEPS - 1 })}</span>
      </div>
      <Progress aria-label={t('teacher.onboarding.progressLabel')} value={(done / (TOUR_STEPS - 1)) * 100} />

      <ol className="flex flex-col gap-tight">
        {content.map((s, i) => {
          // A kész lépéseket a számláló és a csík mutatja; a listában csak a mostani és a következő lépés áll, hogy a panel
          // tartalma (ahol a kiemelt elem van) látszódjon.
          if (i < current || i > current + 1 || (i === TOUR_STEPS - 1 && !finished)) return null;
          const isDone = i < current || (finished && i < TOUR_STEPS - 1);
          const isCurrent = i === current;
          return (
            <li
              key={s.title}
              aria-current={isCurrent ? 'step' : undefined}
              className={cn('flex items-start gap-row', isCurrent && 'rounded-lg bg-card p-tight', isDone && 'text-muted-foreground')}
            >
              <span
                aria-hidden="true"
                className={cn(
                  'grid size-6 shrink-0 place-items-center rounded-full border-2 text-sm font-semibold',
                  isDone ? 'border-foreground bg-foreground text-background' : isCurrent ? 'border-brand' : 'border-muted-foreground',
                )}
              >
                {isDone ? <Icon name="check" size="sm" /> : i + 1}
              </span>
              <div className="flex min-w-0 flex-col gap-snug">
                <h3 className="font-semibold">
                  {s.title}
                  <span className="sr-only">
                    {isDone ? `, ${t('teacher.onboarding.stepDone')}` : isCurrent ? `, ${t('teacher.onboarding.stepCurrent')}` : ''}
                  </span>
                </h3>
                {isCurrent && (
                  <>
                    <p className="text-muted-foreground">{s.text}</p>
                    {s.tip && <p className="text-sm text-muted-foreground">{s.tip}</p>}
                  </>
                )}
              </div>
            </li>
          );
        })}
        {later > 0 && !finished && <li className="ps-[calc(--spacing(6)+var(--spacing-row))] text-sm text-muted-foreground">{t('teacher.onboarding.remaining', { count: later })}</li>}
      </ol>

      <div className="flex flex-wrap items-center gap-tight">
        {current === 0 && (
          <Button variant="outline" onPress={onStart}>
            {t('teacher.onboarding.start')}
          </Button>
        )}
        {finished ? (
          <>
            <Button variant="outline" onPress={onShare}>
              <Icon name="link" data-icon="inline-start" />
              {t('teacher.onboarding.share')}
            </Button>
            <Button variant="ghost" onPress={onFinish}>
              {t('teacher.onboarding.close')}
            </Button>
          </>
        ) : (
          <Button variant="ghost" onPress={onHide} aria-describedby="tour-hide-help">
            {t('teacher.onboarding.hide')}
          </Button>
        )}
      </div>
      {!finished && (
        <p id="tour-hide-help" className="sr-only">
          {t('teacher.onboarding.hideHelp')}
        </p>
      )}
      {/* Az új lépést a felolvasó magától bemondja; a fókusz ott marad, ahol a pedagógus dolgozik. */}
      <p role="status" className="sr-only">
        {t('teacher.onboarding.announce', { n: current + 1, total: TOUR_STEPS, title: step.title })}
      </p>
    </section>
  );
}
