import { useState, type FormEvent } from 'react';
import { Link as AriaLink } from 'react-aria-components';
import { CircleCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';
import { Alert, AlertTitle } from '@/components/ui/alert';
import { FieldGroup } from '@/components/ui/field';
import { AuthLayout } from '../../components/AuthLayout';
import { EmailField, FormError, isEmail, focusFirstInvalid } from '../../components/AuthFields';
import { t } from '../../lib/i18n';
import { supabase } from '../../lib/supabase';

/** A levélben kapott link az Új jelszó oldalra visz. */
function resetRedirectUrl(): string {
  return new URL(`${import.meta.env.BASE_URL}uj-jelszo`, window.location.origin).href;
}

export function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string>();
  const [formError, setFormError] = useState<string>();
  const [sent, setSent] = useState(false);
  const [pending, setPending] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    const invalid = !email.trim() ? t('auth.errors.emailRequired') : !isEmail(email) ? t('auth.errors.emailInvalid') : undefined;
    setError(invalid);
    setFormError(undefined);
    if (invalid) {
      focusFirstInvalid();
      return;
    }
    setPending(true);
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), { redirectTo: resetRedirectUrl() });
    setPending(false);
    // A válasz nem árulja el, létezik-e a fiók; csak a túl sok kérést jelezzük.
    if (error?.code === 'over_email_send_rate_limit' || error?.code === 'over_request_rate_limit') {
      setFormError(t('auth.errors.rateLimit'));
      return;
    }
    setSent(true);
  }

  return (
    <AuthLayout documentTitle={t('auth.forgot.documentTitle')} title={t('auth.forgot.title')} subtitle={t('auth.forgot.subtitle')}>
      <form className="auth-form" onSubmit={submit} noValidate>
        <FieldGroup className="gap-6">
          <EmailField value={email} onChange={setEmail} error={error} autoFocus />
          <Button type="submit" size="lg" className="w-full" isDisabled={pending}>
            {pending && <Spinner data-icon="inline-start" />}
            {t('auth.forgot.submit')}
          </Button>
        </FieldGroup>
      </form>
      <div role="status">
        {sent && (
<Alert>
            <CircleCheck aria-hidden="true" />
            <AlertTitle>{t('auth.forgot.sent')}</AlertTitle>
          </Alert>
        )}
      </div>
      {formError && <FormError message={formError} />}
<AriaLink
        href="/belepes"
        className="w-fit rounded-sm text-base font-semibold underline underline-offset-4 outline-none focus-visible:ring-4 focus-visible:ring-ring/25"
      >
        {t('auth.forgot.backToLogin')}
      </AriaLink>
    </AuthLayout>
  );
}
