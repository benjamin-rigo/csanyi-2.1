import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router';
import { Button, LinkButton } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';
import { FieldGroup } from '@/components/ui/field';
import { AuthLayout } from '../../components/AuthLayout';
import { authErrorMessage, FormError, PasswordField, focusFirstInvalid } from '../../components/AuthFields';
import type { Config } from '../../lib/data';
import { t } from '../../lib/i18n';
import { supabase, useSession } from '../../lib/supabase';

export function NewPassword({ config }: { config: Config }) {
  const navigate = useNavigate();
  const session = useSession();
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string>();
  const [formError, setFormError] = useState<string>();
  const [pending, setPending] = useState(false);
  const min = config.auth.passwordMinLength;

  async function submit(e: FormEvent) {
    e.preventDefault();
    const invalid = password.length < min ? t('auth.errors.passwordShort', { min }) : undefined;
    setError(invalid);
    if (invalid) {
      focusFirstInvalid();
      return;
    }
    setPending(true);
    const { error } = await supabase.auth.updateUser({ password });
    setPending(false);
    if (error) setFormError(authErrorMessage(error));
    else navigate('/projektjeim', { replace: true });
  }

  if (session === undefined) return null;

  return (
    <AuthLayout
      documentTitle={t('auth.newPassword.documentTitle')}
      title={t('auth.newPassword.title')}
      subtitle={session?.user.email ?? t('auth.errors.linkExpired')}
    >
      {session ? (
        <form className="flex flex-col gap-6" onSubmit={submit} noValidate>
          {/* Rejtett felhasználónév: a jelszókezelő ebből tudja, melyik fiókhoz mentse az új jelszót. */}
          <input type="email" autoComplete="username" value={session.user.email ?? ''} readOnly hidden />
          <FieldGroup className="gap-6">
          <PasswordField
            label={t('auth.newPassword.password')}
            value={password}
            onChange={setPassword}
            error={error}
            description={t('auth.passwordHelp', { min })}
            autoComplete="new-password"
            autoFocus
          />
          {formError && <FormError message={formError} />}
          <Button type="submit" size="lg" className="w-full" isDisabled={pending}>
            {pending && <Spinner data-icon="inline-start" />}
            {t('auth.newPassword.submit')}
          </Button>
          </FieldGroup>
        </form>
      ) : (
        <LinkButton href="/elfelejtett-jelszo" size="lg" className="w-full">
          {t('auth.errors.requestNewLink')}
        </LinkButton>
      )}
    </AuthLayout>
  );
}
