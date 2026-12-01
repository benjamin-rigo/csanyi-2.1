import { useState, type FormEvent } from 'react';
import { Link as AriaLink } from 'react-aria-components';
import { CircleCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';
import { Alert, AlertTitle } from '@/components/ui/alert';
import { FieldGroup } from '@/components/ui/field';
import { AuthLayout } from '../../components/AuthLayout';
import { EmailField, FormError, TextAreaField, TextInputField, focusFirstInvalid, isEmail } from '../../components/AuthFields';
import type { Config } from '../../lib/data';
import { t } from '../../lib/i18n';
import { requestAccess } from '../../lib/teacher';

type Errors = { name?: string; email?: string; school?: string; form?: string };

/** Hozzáférés kérése (döntésnapló, 2026-11-18): a kérést az admin látja a Fiókok fülön, és onnan meghívhatja. */
export function RequestAccess({ config }: { config: Config }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [school, setSchool] = useState('');
  const [message, setMessage] = useState('');
  // Rejtett mező: ember nem tölti ki, a robotok igen.
  const [trap, setTrap] = useState('');
  const [errors, setErrors] = useState<Errors>({});
  const [pending, setPending] = useState(false);
  const [sent, setSent] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    const next: Errors = {
      name: !name.trim() ? t('auth.request.errors.nameRequired') : undefined,
      email: !email.trim() ? t('auth.errors.emailRequired') : !isEmail(email) ? t('auth.errors.emailInvalid') : undefined,
      school: !school.trim() ? t('auth.request.errors.schoolRequired') : undefined,
    };
    setErrors(next);
    if (next.name || next.email || next.school) {
      focusFirstInvalid();
      return;
    }
    if (trap) return setSent(true);
    setPending(true);
    const error = await requestAccess({ name, email, school, message });
    setPending(false);
    if (error) setErrors({ form: t(error === 'rate_limit' ? 'auth.request.errors.rateLimit' : 'auth.request.errors.other') });
    else setSent(true);
  }

  return (
    <AuthLayout
      documentTitle={t('auth.request.documentTitle')}
      title={t('auth.request.title')}
      subtitle={t('auth.request.subtitle')}
      footnote={t('auth.request.question', { email: config.contactEmail })}
    >
      {!sent && (
        <form className="auth-form" onSubmit={submit} noValidate>
          <FieldGroup className="gap-6">
            <TextInputField
              label={t('auth.request.name')}
              value={name}
              onChange={setName}
              error={errors.name}
              autoComplete="name"
              maxLength={100}
              autoFocus
            />
            <EmailField value={email} onChange={setEmail} error={errors.email} />
            <TextInputField
              label={t('auth.request.school')}
              value={school}
              onChange={setSchool}
              error={errors.school}
              autoComplete="organization"
              maxLength={200}
            />
            <TextAreaField
              label={t('auth.request.message')}
              value={message}
              onChange={setMessage}
              description={t('auth.request.messageHelp')}
              maxLength={1000}
            />
            {/* Rejtett mező: ember nem tölti ki, a robotok igen. */}
            <input
              className="sr-only"
              name="website"
              tabIndex={-1}
              autoComplete="off"
              aria-hidden="true"
              value={trap}
              onChange={(e) => setTrap(e.target.value)}
            />
            {errors.form && <FormError message={errors.form} />}
            <Button type="submit" size="lg" className="w-full" isDisabled={pending}>
            {pending && <Spinner data-icon="inline-start" />}
            {t('auth.request.submit')}
          </Button>
            <p className="text-base text-muted-foreground">{t('auth.request.privacy')}</p>
          </FieldGroup>
        </form>
      )}
      <div role="status">
        {sent && (
<Alert>
            <CircleCheck aria-hidden="true" />
            <AlertTitle>{t('auth.request.sent')}</AlertTitle>
          </Alert>
        )}
      </div>
<AriaLink
        href="/belepes"
        className="w-fit rounded-sm text-base font-semibold underline underline-offset-4 outline-none focus-visible:ring-4 focus-visible:ring-ring/25"
      >
        {t('auth.request.backToLogin')}
      </AriaLink>
    </AuthLayout>
  );
}
