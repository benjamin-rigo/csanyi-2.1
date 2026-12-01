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
  'flex h-12 w-full items-center gap-3 rounded-full px-4 text-base font-semibold outline-none transition-colors hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background [&_svg]:size-5 [&_svg]:shrink-0';
const active = 'bg-primary text-primary-foreground hover:bg-primary';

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
          <span className="text-[0.9375rem] font-normal opacity-80">{t('teacher.profileLink')}</span>
        </span>
      </AriaLink>
    </div>
  );
}

/** Pedagógus oldal (2.1): visszafogott keret. Gépen bal oldalsáv, telefonon fejléc és kicsúszó menü. */
export function TeacherLayout({ documentTitle, children }: { documentTitle: string; children: ReactNode }) {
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
    <AriaLink href="/projektjeim" className="flex flex-col rounded-sm outline-none focus-visible:ring-4 focus-visible:ring-ring/25">
      <span className="font-heading text-2xl font-extrabold tracking-tight">{t('app.name')}</span>
      <span className="text-[0.9375rem] font-semibold uppercase tracking-[0.12em] text-muted-foreground">{t('teacher.areaLabel')}</span>
    </AriaLink>
  );

  return (
    <div className="min-h-dvh bg-background text-foreground lg:grid lg:grid-cols-[18rem_1fr]">
      <aside aria-label={t('teacher.sidebarLabel')} className="hidden lg:sticky lg:top-0 lg:flex lg:h-dvh lg:flex-col lg:gap-10 lg:p-6">
        {wordmark}
        <TeacherNav pathname={pathname} />
      </aside>

      <header className="flex items-center justify-between gap-4 px-5 py-4 lg:hidden">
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

      <main className="min-w-0 px-5 pb-16 pt-4 lg:px-12 lg:pt-12">
        <div className="mx-auto w-full max-w-6xl">{children}</div>
      </main>
    </div>
  );
}
