import type { ReactNode } from 'react';
import { Link as AriaLink } from 'react-aria-components';
import { t } from '../lib/i18n';
import { TextLink } from '@/components/ui/text-link';
import { assetUrl, type Config } from '../lib/data';
import { Logo, PartnerLogo } from './Logo';

/** Jogi dokumentum linkje. Amíg nincs címe (config.json: üres vagy „#”), letiltva látszik, mellette az ok. */
export function DocLink({ href, children }: { href: string; children: ReactNode }) {
  const style = 'rounded-sm underline-offset-4 outline-none focus-visible:ring-3 focus-visible:ring-ring';
  if (href && href !== '#')
    return (
      <AriaLink href={href} className={`${style} underline`}>
        {children}
      </AriaLink>
    );
  return (
    <AriaLink isDisabled className={`${style} opacity-70`}>
      {children} {t('footer.soon')}
    </AriaLink>
  );
}

/** A nyilvános oldalak láblécének alsó sora (főoldal, Súgó): a két logó és a jogi linkek, mindenhol ugyanígy. */
export function SiteFooterBar({ config, showHelp = true }: { config: Config; showHelp?: boolean }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-related">
      <span className="flex items-center gap-group font-heading text-xl font-extrabold">
        <Logo />
        <PartnerLogo href={config.links.foundation} src={assetUrl('media/csanyi-alapitvany-logo.svg')} />
      </span>
      <nav aria-label={t('footer.legalLabel')} className="flex flex-wrap gap-x-related gap-y-tight text-body">
        {showHelp && <TextLink href={config.links.help}>{t('nav.help')}</TextLink>}
        <DocLink href={config.links.accessibility}>{t('footer.accessibility')}</DocLink>
        <DocLink href={config.links.privacy}>{t('footer.privacy')}</DocLink>
        <DocLink href={config.links.terms}>{t('footer.terms')}</DocLink>
      </nav>
    </div>
  );
}
