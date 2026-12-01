import { useState, type FormEvent } from 'react';
import { Navigate, useNavigate } from 'react-router';
import { Link as AriaLink } from 'react-aria-components';
import { CircleAlert, Eye, EyeOff } from 'lucide-react';
import { AuthLayout } from '@/components/AuthLayout';
import { authErrorMessage, isEmail, focusFirstInvalid } from '@/components/AuthFields';
import { Button, LinkButton } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from '@/components/ui/input-group';
import { Checkbox } from '@/components/ui/checkbox';
import { Field, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field';
import { Alert, AlertTitle } from '@/components/ui/alert';
import { Separator } from '@/components/ui/separator';
import { Spinner } from '@/components/ui/spinner';
import type { Config } from '@/lib/data';
import { t } from '@/lib/i18n';
import { setRememberMe, supabase, useSession } from '@/lib/supabase';

export function Login({ config }: { config: Config }) {
  const navigate = useNavigate();
  const session = useSession();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(true);
  const [errors, setErrors] = useState<{ email?: string; password?: string; form?: string }>({});
  const [pending, setPending] = useState(false);

  if (session) return <Navigate to="/projektjeim" replace />;

  async function submit(e: FormEvent) {
    e.preventDefault();
    const next = {
      email: !email.trim() ? t('auth.errors.emailRequired') : !isEmail(email) ? t('auth.errors.emailInvalid') : undefined,
      password: !password ? t('auth.errors.passwordRequired') : undefined,
    };
    setErrors(next);
    if (next.email || next.password) {
      focusFirstInvalid();
      return;
    }
    setPending(true);
    setRememberMe(remember);
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    setPending(false);
    if (error) setErrors({ form: authErrorMessage(error) });
    else navigate('/projektjeim', { replace: true });
  }

  return (
    <AuthLayout documentTitle={t('auth.login.documentTitle')} title={t('auth.login.title')} subtitle={t('auth.login.subtitle')}>
      <form className="auth-form" onSubmit={submit} noValidate>
        <FieldGroup className="gap-6">
          <Field data-invalid={Boolean(errors.email) || undefined}>
            <FieldLabel htmlFor="login-email">{t('auth.email')}</FieldLabel>
            <Input
              id="login-email"
              type="email"
              autoComplete="email"
              placeholder={t('auth.emailPlaceholder')}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              aria-invalid={Boolean(errors.email) || undefined}
              aria-describedby={errors.email ? 'login-email-error' : undefined}
              autoFocus
            />
            {errors.email && <FieldError id="login-email-error">{errors.email}</FieldError>}
          </Field>

          <Field data-invalid={Boolean(errors.password) || undefined}>
            <div className="flex items-center justify-between gap-4">
              <FieldLabel htmlFor="login-password">{t('auth.password')}</FieldLabel>
              <AriaLink
                href="/elfelejtett-jelszo"
                className="rounded-sm text-base font-semibold underline underline-offset-4 outline-none focus-visible:ring-4 focus-visible:ring-ring/25"
              >
                {t('auth.login.forgot')}
              </AriaLink>
            </div>
            <InputGroup>
              <InputGroupInput
                id="login-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                aria-invalid={Boolean(errors.password) || undefined}
                aria-describedby={errors.password ? 'login-password-error' : undefined}
              />
              <InputGroupAddon align="inline-end">
                <InputGroupButton
                  size="icon-xs"
                  aria-label={t('auth.showPassword')}
                  aria-pressed={showPassword}
                  onPress={() => setShowPassword((s) => !s)}
                >
                  {showPassword ? <EyeOff aria-hidden="true" /> : <Eye aria-hidden="true" />}
                </InputGroupButton>
              </InputGroupAddon>
            </InputGroup>
            {errors.password && <FieldError id="login-password-error">{errors.password}</FieldError>}
          </Field>

          <div className="flex items-center gap-3">
            <Checkbox isSelected={remember} onChange={setRemember} aria-labelledby="login-remember" />
            <span id="login-remember" className="cursor-pointer text-base font-semibold" onClick={() => setRemember((r) => !r)}>
              {t('auth.login.remember')}
            </span>
          </div>

          {errors.form && (
            <Alert variant="destructive" role="alert">
              <CircleAlert aria-hidden="true" />
              <AlertTitle>{errors.form}</AlertTitle>
            </Alert>
          )}

          <Button type="submit" size="lg" className="w-full" isDisabled={pending}>
            {pending && <Spinner data-icon="inline-start" />}
            {t('auth.login.submit')}
          </Button>
        </FieldGroup>
      </form>

      <Separator />

      <div className="flex flex-col gap-4">
        <p className="text-base text-muted-foreground">{t('auth.login.noAccount')}</p>
        <LinkButton href={config.links.requestAccess} variant="outline" size="lg" className="w-full">
          {t('auth.login.requestAccess')}
        </LinkButton>
      </div>
    </AuthLayout>
  );
}
