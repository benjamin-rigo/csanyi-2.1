import type { ReactNode } from 'react';
import { Link as AriaLink } from 'react-aria-components';
import { t } from '../lib/i18n';

/** Jogi dokumentum linkje. Amíg nincs címe (config.json: üres vagy „#”), letiltva látszik, mellette az ok. */
export function DocLink({ href, children }: { href: string; children: ReactNode }) {
  const style = 'rounded-sm underline-offset-4 outline-none focus-visible:ring-4 focus-visible:ring-ring/25';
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
