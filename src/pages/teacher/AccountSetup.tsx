import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';
import { Checkbox } from '@/components/ui/checkbox';
import { Field, FieldError, FieldGroup } from '@/components/ui/field';
import { AuthLayout } from '../../components/AuthLayout';
import { DocLink } from '../../components/SiteHeader';
import { authErrorMessage, EmailField, FormError, PasswordField, TextInputField, focusFirstInvalid } from '../../components/AuthFields';
import type { Config } from '../../lib/data';
import { t } from '../../lib/i18n';
import { supabase, useSession } from '../../lib/supabase';

/** Fiók beállítása a meghívó után (7): név, jelszó, ÁSZF. Az e-mail a meghívóból jön. */
export function AccountSetup({ config }: { config: Config }) {
  const navigate = useNavigate();
  const session = useSession();
  // Amíg a pedagógus nem ír bele, a meghívóban megadott név látszik (ha van).
  const [typedName, setName] = useState<string | null>(null);
  const name = typedName ?? (session?.user.user_metadata as { name?: string } | undefined)?.name ?? '';
  const [password, setPassword] = useState('');
  const [terms, setTerms] = useState(false);
  const [errors, setErrors] = useState<{ name?: string; password?: string; terms?: string; form?: string }>({});
  const [pending, setPending] = useState(false);
  const min = config.auth.passwordMinLength;

  async function submit(e: FormEvent) {
    e.preventDefault();
    const next = {
      name: !name.trim() ? t('auth.errors.nameRequired') : undefined,
      password: password.length < min ? t('auth.errors.passwordShort', { min }) : undefined,
      terms: !terms ? t('auth.errors.termsRequired') : undefined,
    };
    setErrors(next);
    if (next.name || next.password || next.terms || !session) {
      focusFirstInvalid();
      return;
    }
    setPending(true);
    const { error } = await supabase.auth.updateUser({ password, data: { name: name.trim() } });
    if (error) {
      setPending(false);
      setErrors({ form: authErrorMessage(error) });
      return;
    }
    const { error: profileError } = await supabase
      .from('profiles')
      .update({ name: name.trim(), terms_accepted_at: new Date().toISOString() })
      .eq('id', session.user.id);
    setPending(false);
    if (profileError) setErrors({ form: t('auth.errors.generic') });
    // Az új pedagógus az Első lépésekkel kezd: a mintával (döntésnapló).
    else navigate('/minta', { replace: true });
  }

  if (session === undefined) return null;

  return (
    <AuthLayout
      documentTitle={t('auth.setup.documentTitle')}
      title={t('auth.setup.title')}
      subtitle={session ? t('auth.setup.subtitle') : t('auth.setup.needsInvite')}
    >
      {session && (
        <form className="flex flex-col gap-6" onSubmit={submit} noValidate>
          <FieldGroup className="gap-6">
          <EmailField value={session.user.email ?? ''} onChange={() => undefined} description={t('auth.setup.emailHelp')} isReadOnly />
          <TextInputField
            label={t('auth.setup.name')}
            value={name}
            onChange={setName}
            error={errors.name}
            description={t('auth.setup.nameHelp')}
            autoComplete="name"
            autoFocus
          />
          <PasswordField
            value={password}
            onChange={setPassword}
            error={errors.password}
            description={t('auth.passwordHelp', { min })}
            autoComplete="new-password"
          />
          <Field data-invalid={Boolean(errors.terms) || undefined}>
            <div className="flex items-start gap-4">
              <Checkbox
                isSelected={terms}
                onChange={setTerms}
                isInvalid={Boolean(errors.terms)}
                aria-labelledby="setup-terms"
                aria-describedby={errors.terms ? 'setup-terms-error' : undefined}
                className="mt-0.5"
              />
              <span id="setup-terms" className="text-base">
                {t('auth.setup.termsBefore')}
                <DocLink href={config.links.terms}>{t('auth.setup.terms')}</DocLink>
                {t('auth.setup.termsMiddle')}
                <DocLink href={config.links.privacy}>{t('auth.setup.privacy')}</DocLink>
                {t('auth.setup.termsAfter')}
              </span>
            </div>
            {errors.terms && <FieldError id="setup-terms-error">{errors.terms}</FieldError>}
          </Field>
          {errors.form && <FormError message={errors.form} />}
          <Button type="submit" size="lg" className="w-full" isDisabled={pending}>
            {pending && <Spinner data-icon="inline-start" />}
            {t('auth.setup.submit')}
          </Button>
          </FieldGroup>
        </form>
      )}
    </AuthLayout>
  );
}
