import { useDarkMode } from '@/lib/theme';
import { Logo } from './Logo';
import { useEffect, useState, type ReactNode } from 'react';
import { useLocation } from 'react-router';
import { Link as AriaLink } from 'react-aria-components';
import { ExternalLink, Globe, HelpCircle, Image, Menu, Shield, type LucideIcon } from 'lucide-react';
import { t } from '@/lib/i18n';
import { useIsAdmin } from '@/lib/admin';
import { useConfig } from '@/lib/data';
import { useProfile } from '@/lib/teacher';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Sheet, SheetHeader, SheetTitle } from '@/components/ui/sheet';

function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join('');
}

const item =
  // Pill szabály: ikon felőli margó = (magasság - ikon) / 2, a másik oldalon a magasság fele.
  'flex h-(--h) w-full items-center gap-4 rounded-full ps-[calc((var(--h)-var(--i))/2)] pe-[calc(var(--h)/2)] text-base font-semibold outline-none transition-colors [--h:--spacing(12)] [--i:--spacing(5)] hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background [&_svg]:size-(--i) [&_svg]:shrink-0';
// Itt vagy: zöld keret és zöld felirat, ugyanúgy, mint a kiválasztott fül és eszköz (a zöld kitöltés a fő gombé).
const active = 'bg-card text-primary ring-2 ring-inset ring-primary';

/** A menü tartalma (oldalsáv gépen, kicsúszó panel telefonon). */
function TeacherNav({ pathname }: { pathname: string }) {
  const profile = useProfile();
  const isAdmin = useIsAdmin();
  const help = useConfig()?.links.help ?? '/sugo';
  const helpHref = help.startsWith('/') ? import.meta.env.BASE_URL + help.slice(1) : help;
  const link = (href: string, label: string, Icon: LucideIcon) => {
    const current = pathname.startsWith(href);
    return (
      <AriaLink href={href} aria-current={current ? 'page' : undefined} className={cn(item, current && active)}>
        <Icon aria-hidden="true" />
        {label}
      </AriaLink>
    );
  };
  const external = (href: string, label: string, Icon: LucideIcon) => (
    <a href={href} target="_blank" rel="noreferrer" className={item}>
      <Icon aria-hidden="true" />
      <span className="flex-1">
        {label}
        <span className="sr-only"> {t('teacher.nav.newTab')}</span>
      </span>
      <ExternalLink aria-hidden="true" className="text-muted-foreground" />
    </a>
  );

  return (
    <div className="flex h-full flex-col gap-8">
      <nav aria-label={t('teacher.navLabel')} className="flex flex-col gap-1">
        {link('/projektjeim', t('teacher.nav.projects'), Image)}
        {isAdmin && link('/admin', t('teacher.nav.admin'), Shield)}
        {external(import.meta.env.BASE_URL, t('teacher.nav.gallery'), Globe)}
        {external(helpHref, t('teacher.nav.help'), HelpCircle)}
      </nav>
      <AriaLink
        href="/profil"
        aria-current={pathname.startsWith('/profil') ? 'page' : undefined}
        className={cn(item, 'mt-auto h-16', pathname.startsWith('/profil') && active)}
      >
        <Avatar>
          <AvatarFallback>{initials(profile?.name || profile?.email || '')}</AvatarFallback>
        </Avatar>
        <span className="flex min-w-0 flex-col">
          <span className="truncate">{profile?.name || profile?.email}</span>
          <span className="text-sm font-normal opacity-80">{t('teacher.profileLink')}</span>
        </span>
      </AriaLink>
    </div>
  );
}

/** Pedagógus oldal (2.1): visszafogott keret. 768 px-től fix bal oldalsáv (alul a profil), alatta fejléc és kicsúszó menü. */
export function TeacherLayout({ documentTitle, children }: { documentTitle: string; children: ReactNode }) {
  useDarkMode();
  const { pathname } = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [menuPath, setMenuPath] = useState(pathname);
  if (menuPath !== pathname) {
    setMenuPath(pathname);
    setMenuOpen(false);
  }

  useEffect(() => {
    document.title = documentTitle;
  }, [documentTitle]);


  const wordmark = (
    <AriaLink href="/projektjeim" className="flex flex-col rounded-sm outline-none focus-visible:ring-3 focus-visible:ring-ring">
      <span className="font-heading text-2xl font-extrabold tracking-tight"><Logo /></span>
      <span className="text-sm font-semibold text-muted-foreground">{t('teacher.areaLabel')}</span>
    </AriaLink>
  );

  return (
    <div className="min-h-dvh bg-background text-foreground md:grid md:grid-cols-[18rem_1fr]">
      <aside aria-label={t('teacher.sidebarLabel')} className="hidden md:sticky md:top-0 md:flex md:h-dvh md:flex-col md:gap-group md:p-6">
        {/* A logó blokkja és minden oldal fejléce (data-page-header) ugyanolyan magas (--page-head-h): a menü minden oldalon
            ugyanott kezdődik, egy vonalban a tartalom első elemével. Mindkettő tartalma függőlegesen középen áll. */}
        <div className="flex h-(--page-head-h) shrink-0 flex-col justify-center">{wordmark}</div>
        <TeacherNav pathname={pathname} />
      </aside>

      <header className="flex items-center justify-between gap-4 px-4 sm:px-6 py-4 md:hidden">
        {wordmark}
        <Button variant="outline" onPress={() => setMenuOpen(true)} aria-expanded={menuOpen}>
          <Menu data-icon="inline-start" aria-hidden="true" />
          {t('teacher.menu')}
        </Button>
      </header>
      <Sheet isOpen={menuOpen} onOpenChange={setMenuOpen} side="left">
        <SheetHeader>
          <SheetTitle className="sr-only">{t('teacher.menu')}</SheetTitle>
          {wordmark}
        </SheetHeader>
        <div className="px-4">
          <TeacherNav pathname={pathname} />
        </div>
      </Sheet>

      <main className="min-w-0 px-4 sm:px-6 pb-16 pt-4 md:pt-6 lg:px-12">
        <div className="mx-auto w-full max-w-6xl">{children}</div>
      </main>
    </div>
  );
}
