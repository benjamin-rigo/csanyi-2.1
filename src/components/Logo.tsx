import { Link as AriaLink } from 'react-aria-components';
import { t } from '../lib/i18n';

/** A jel: a bal fele szem, a jobb fele hang (docs/logo). Színe a szövegé. */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="2 9 56 42" aria-hidden="true" focusable="false" className={className}>
      <g fill="currentColor">
        <path fillRule="evenodd" d="M30,9 A28,21 0 0 0 30,51Z M30,19.5 A35,26.25 0 0 0 2,30 A35,26.25 0 0 0 30,40.5Z" />
        <path d="M30,19.5 A14,10.5 0 0 0 30,40.5Z" />
        <path d="M30,19.5 A14,10.5 0 0 1 30,40.5 A17.5,13.125 0 0 0 30,19.5Z" />
        <path d="M30,9 A28,21 0 0 1 30,51 A36.65,27.4875 0 0 0 30,9Z" />
      </g>
    </svg>
  );
}

/** A Csányi Alapítvány logója egyszínűen (a szöveg színével), hogy sötét felületen is látsszon; a honlapjukra visz. */
export function PartnerLogo({ href, src }: { href: string; src: string }) {
  return (
    <AriaLink
      href={href}
      target="_blank"
      aria-label={t('footer.foundation')}
      className="inline-flex rounded-sm outline-none focus-visible:ring-3 focus-visible:ring-ring"
    >
      <span
        aria-hidden="true"
        className="block aspect-[512/328] h-(--logo-partner-h) bg-current"
        style={{ maskImage: `url(${src})`, WebkitMaskImage: `url(${src})`, maskSize: 'contain', maskRepeat: 'no-repeat', WebkitMaskRepeat: 'no-repeat' }}
      />
    </AriaLink>
  );
}

/** Jel és név egy sorban. Az arányok a felirat betűméretéből jönnek (tokens.css: --logo-mark-h, --logo-gap). */
export function Logo() {
  return (
    <span data-slot="logo" className="inline-flex items-center gap-(--logo-gap)">
      <LogoMark className="h-(--logo-mark-h) w-auto shrink-0" />
      <span className="[text-box:trim-both_cap_alphabetic]">{t('app.name')}</span>
    </span>
  );
}
