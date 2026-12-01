import { FieldDescription } from '@/components/ui/field';
import { useState } from 'react';
import { CircleAlert } from 'lucide-react';
import { Alert, AlertTitle } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button, LinkButton } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Spinner } from '@/components/ui/spinner';
import { t, tList } from '../../lib/i18n';
import { Icon } from '../Icon';

type Step = { title: string; text: string; points?: string[]; hint?: string };

/**
 * Első lépések sáv (9a, 9b) a szerkesztő bal oldalán: lépések pipákkal, haladás, az aktuális lépés teendője.
 * Mintában (sample) csak az 1. lépés él a „Most te jössz” gombbal; a gyakorló projektben a lépések maguktól teljesülnek.
 */
export function OnboardingPanel({
  mode,
  steps,
  finished,
  onStart,
  starting,
  startError,
}: {
  mode: 'sample' | 'practice';
  steps: boolean[];
  finished: boolean;
  onStart?: () => void;
  starting?: boolean;
  startError?: boolean;
}) {
  const content = tList<Step>('teacher.onboarding.steps');
  const done = steps.filter(Boolean).length;
  const current = mode === 'sample' ? 0 : steps.findIndex((s) => !s);
  // Keskeny nézetben (a rajzterület fölött) a lépés részletei lenyithatók, hogy a kép kapja a helyet.
  const [more, setMore] = useState(false);

  return (
    <aside className="onboarding" aria-labelledby="onboarding-title">
      {/* A cím elöl, alatta szorosan a címke és a haladás: együtt egy fejléc, a lépések ettől távolabb. */}
      <div className="onboarding-head">
        <h2 id="onboarding-title">{t('teacher.onboarding.title')}</h2>
        <div className="onboarding-head-row">
          <Badge variant="secondary">{t('teacher.onboarding.label')}</Badge>
          <span className="text-sm text-muted-foreground">
            {done ? t('teacher.onboarding.progress', { done, total: steps.length }) : t('teacher.onboarding.stepsCount', { total: steps.length })}
          </span>
        </div>
        {/* Üres csík hibának hatna: a haladás az első kész lépéstől látszik. */}
        {done > 0 && (
          <Progress aria-label={t('teacher.onboarding.progressLabel')} value={(done / steps.length) * 100} />
        )}
      </div>

      {finished ? (
        <div className="onboarding-current" role="status">
          <h3>{t('teacher.onboarding.doneTitle')}</h3>
          <p>{t('teacher.onboarding.doneText')}</p>
          <LinkButton href="/projektjeim" size="sm">
            {t('teacher.onboarding.doneButton')}
          </LinkButton>
        </div>
      ) : (
        <ol className="onboarding-steps">
          {content.map((step, i) => {
            const isCurrent = i === current;
            const isDone = mode === 'practice' && steps[i];
            return (
              <li
                key={step.title}
                className={isCurrent ? 'onboarding-current' : 'onboarding-step'}
                aria-current={isCurrent ? 'step' : undefined}
              >
                <span className={`onboarding-num${isDone ? ' is-done' : ''}`} aria-hidden="true">
                  {isDone ? <Icon name="check" size="sm" /> : i + 1}
                </span>
                <div className="onboarding-step-body">
                  <h3>
                    {step.title}
                    <span className="sr-only">
                      {isDone ? `, ${t('teacher.onboarding.stepDone')}` : isCurrent ? `, ${t('teacher.onboarding.stepCurrent')}` : ''}
                    </span>
                  </h3>
                  {isCurrent && (
                    <>
                      <div className="onboarding-details" id="onboarding-details" data-open={more}>
                        <p>{step.text}</p>
                        {step.points && (
                          <ul className="onboarding-points">
                            {step.points.map((p) => (
                              <li key={p}>
                                <Icon name="check" size="sm" />
                                {p}
                              </li>
                            ))}
                          </ul>
                        )}
                        {step.hint && <FieldDescription>{step.hint}</FieldDescription>}
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="onboarding-more"
                        aria-expanded={more}
                        aria-controls="onboarding-details"
                        onPress={() => setMore((m) => !m)}
                      >
                        {more ? t('teacher.onboarding.less') : t('teacher.onboarding.more')}
                        <Icon name="chevron" data-icon="inline-end" />
                      </Button>
                      {mode === 'sample' && onStart && (
                        <Button size="sm" onPress={onStart} isDisabled={starting}>
                          {starting && <Spinner data-icon="inline-start" />}
                          {t('teacher.onboarding.start')}
                          <Icon name="forward" data-icon="inline-end" />
                        </Button>
                      )}
                      {startError && (
                        <Alert variant="destructive">
                          <CircleAlert />
                          <AlertTitle>{t('teacher.onboarding.startError')}</AlertTitle>
                        </Alert>
                      )}
                    </>
                  )}
                </div>
              </li>
            );
          })}
        </ol>
      )}

      {!finished && (
        <div className="onboarding-foot">
          {mode === 'practice' && (
            <LinkButton href="/minta" variant="outline" size="sm">
              <Icon name="eye" data-icon="inline-start" />
              {t('teacher.onboarding.openSample')}
            </LinkButton>
          )}
          <LinkButton href="/projektjeim" variant="ghost" size="sm">
            {t('teacher.onboarding.later')}
          </LinkButton>
        </div>
      )}
    </aside>
  );
}
