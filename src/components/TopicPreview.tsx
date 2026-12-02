import { Dialog, DialogClose, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { LinkButton } from '@/components/ui/button';
import { assetUrl } from '@/lib/data';
import { t } from '@/lib/i18n';
import type { Topic } from '@/pages/Home';

/**
 * Egy téma képeinek előnézete (döntés 2026-12-02): kártyák nagy képpel, címmel, rövid leírással. Minden kártyán
 * „Felfedezés”, ami a lapozót annál a képnél nyitja (ott a Kép infó indítja a hangot, mint a téma elején).
 * Felolvasó: ablak a téma címével, a képszám, lista, kártyánként cím (címsor), leírás, „Felfedezés: [cím]”.
 */
export function TopicPreview({ topic, isOpen, onOpenChange }: { topic: Topic; isOpen: boolean; onOpenChange: (open: boolean) => void }) {
  const titleId = `preview-${topic.id}-title`;
  const descId = `preview-${topic.id}-desc`;
  return (
    <Dialog
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      size="lg"
      showCloseButton={false}
      // Portálban nyílik: a gyerek-sűrűséget (betű, gombméret) itt is meg kell adni.
      data-density="kid"
      aria-labelledby={titleId}
      aria-describedby={descId}
    >
      <DialogHeader>
        <DialogTitle id={titleId}>{topic.label}</DialogTitle>
        <DialogDescription id={descId}>{t('home.count', { count: topic.projects.length })}</DialogDescription>
      </DialogHeader>
      <ul className="grid gap-related sm:grid-cols-2">
        {topic.projects.map((project, i) => (
          <li key={project.id} className="flex">
            <Card raised className="flex-1">
              {project.image.src && <img src={assetUrl(project.image.src)} alt="" loading="lazy" className="aspect-4/3 w-full object-cover" />}
              <CardHeader>
                <CardTitle>
                  <h3>{project.title}</h3>
                </CardTitle>
                {project.shortDescription && <CardDescription>{project.shortDescription}</CardDescription>}
              </CardHeader>
              <CardContent className="mt-auto">
                <LinkButton href={`/tema/${topic.id}/${i + 1}`} variant="outline" className="w-full" aria-label={t('home.exploreLabel', { title: project.title })}>
                  {t('home.explore')}
                </LinkButton>
              </CardContent>
            </Card>
          </li>
        ))}
      </ul>
      <DialogClose variant="outline" className="justify-self-start">
        {t('home.close')}
      </DialogClose>
    </Dialog>
  );
}
