import { useId, useState, type ReactNode } from 'react';
import type { AuthError } from '@supabase/supabase-js';
import { CircleAlert, Eye, EyeOff } from 'lucide-react';
import { t } from '@/lib/i18n';
import { Input } from '@/components/ui/input';
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from '@/components/ui/input-group';
import { Textarea } from '@/components/ui/textarea';
import { Field, FieldDescription, FieldError, FieldLabel } from '@/components/ui/field';
import { Alert, AlertTitle } from '@/components/ui/alert';

type FieldProps = {
  value: string;
  onChange: (value: string) => void;
  error?: string;
  description?: ReactNode;
  autoFocus?: boolean;
};

/** Leírás és hiba azonosítói a mezőhöz (aria-describedby). */
function describedBy(id: string, description?: ReactNode, error?: string) {
  return [description && `${id}-desc`, error && `${id}-error`].filter(Boolean).join(' ') || undefined;
}

/** Egysoros szövegmező címkével, leírással és hibával (shadcn Field). */
export function TextInputField({
  id: idProp,
  label,
  value,
  onChange,
  error,
  description,
  autoFocus,
  autoComplete,
  type = 'text',
  placeholder,
  maxLength,
  isReadOnly,
  labelAction,
  endAdornment,
}: FieldProps & {
  id?: string;
  label: string;
  autoComplete?: string;
  type?: string;
  placeholder?: string;
  maxLength?: number;
  isReadOnly?: boolean;
  labelAction?: ReactNode;
  endAdornment?: ReactNode;
}) {
  const autoId = useId();
  const id = idProp ?? autoId;
  return (
    <Field data-invalid={Boolean(error) || undefined}>
      <div className="flex items-center justify-between gap-4">
        <FieldLabel htmlFor={id}>{label}</FieldLabel>
        {labelAction}
      </div>
      {endAdornment ? (
        // A mezőbe tett gomb (pl. jelszó megjelenítése) a mező mellett ül, közös keretben: nem takarja a beírt szöveget.
        <InputGroup>
          <InputGroupInput
            id={id}
            type={type}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            autoComplete={autoComplete}
            placeholder={placeholder}
            maxLength={maxLength}
            readOnly={isReadOnly}
            autoFocus={autoFocus}
            aria-invalid={Boolean(error) || undefined}
            aria-describedby={describedBy(id, description, error)}
          />
          <InputGroupAddon align="inline-end">{endAdornment}</InputGroupAddon>
        </InputGroup>
      ) : (
        <Input
          id={id}
          type={type}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          autoComplete={autoComplete}
          placeholder={placeholder}
          maxLength={maxLength}
          readOnly={isReadOnly}
          autoFocus={autoFocus}
          aria-invalid={Boolean(error) || undefined}
          aria-describedby={describedBy(id, description, error)}
        />
      )}
      {description && <FieldDescription id={`${id}-desc`}>{description}</FieldDescription>}
      {error && <FieldError id={`${id}-error`}>{error}</FieldError>}
    </Field>
  );
}

/** Többsoros szövegmező (shadcn Field + Textarea). */
export function TextAreaField({
  id: idProp,
  label,
  value,
  onChange,
  error,
  description,
  maxLength,
  rows = 3,
  className,
}: FieldProps & { id?: string; label: string; maxLength?: number; rows?: number; className?: string }) {
  const autoId = useId();
  const id = idProp ?? autoId;
  return (
    <Field data-invalid={Boolean(error) || undefined}>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <Textarea
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        maxLength={maxLength}
        rows={rows}
        className={className}
        aria-invalid={Boolean(error) || undefined}
        aria-describedby={describedBy(id, description, error)}
      />
      {description && <FieldDescription id={`${id}-desc`}>{description}</FieldDescription>}
      {error && <FieldError id={`${id}-error`}>{error}</FieldError>}
    </Field>
  );
}

export function EmailField({ value, onChange, error, description, autoFocus, isReadOnly }: FieldProps & { isReadOnly?: boolean }) {
  return (
    <TextInputField
      label={t('auth.email')}
      type="email"
      // A fiók azonosítója: a jelszókezelő ehhez az e-mail címhez menti a jelszót.
      autoComplete="username"
      placeholder={t('auth.emailPlaceholder')}
      value={value}
      onChange={onChange}
      error={error}
      description={description}
      autoFocus={autoFocus}
      isReadOnly={isReadOnly}
    />
  );
}

export function PasswordField({
  value,
  onChange,
  error,
  description,
  autoFocus,
  label = t('auth.password'),
  labelAction,
  autoComplete,
}: FieldProps & { label?: string; labelAction?: ReactNode; autoComplete: 'current-password' | 'new-password' }) {
  const [visible, setVisible] = useState(false);
  return (
    <TextInputField
      label={label}
      type={visible ? 'text' : 'password'}
      autoComplete={autoComplete}
      value={value}
      onChange={onChange}
      error={error}
      description={description}
      autoFocus={autoFocus}
      labelAction={labelAction}
      endAdornment={
        <InputGroupButton
          size="icon-xs"
          aria-label={t('auth.showPassword')}
          aria-pressed={visible}
          onPress={() => setVisible((v) => !v)}
        >
          {visible ? <EyeOff aria-hidden="true" /> : <Eye aria-hidden="true" />}
        </InputGroupButton>
      }
    />
  );
}

export function isEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}

/** A Supabase hibakódjai felhasználói nyelvre. */
export function authErrorMessage(error: AuthError): string {
  switch (error.code) {
    case 'invalid_credentials':
      return t('auth.errors.invalidCredentials');
    case 'over_email_send_rate_limit':
    case 'over_request_rate_limit':
      return t('auth.errors.rateLimit');
    case 'same_password':
      return t('auth.errors.samePassword');
    default:
      return t('auth.errors.generic');
  }
}

/** Az űrlap egészére vonatkozó hiba (pl. hibás jelszó): a felolvasó azonnal bemondja. */
export function FormError({ message }: { message: string }) {
  return (
    <Alert variant="destructive" role="alert">
      <CircleAlert aria-hidden="true" />
      <AlertTitle>{message}</AlertTitle>
    </Alert>
  );
}

/** Sikertelen ellenőrzés után a fókusz az első hibás mezőre kerül, így a felolvasó azt mondja be. */
export function focusFirstInvalid() {
  requestAnimationFrame(() => {
    document.querySelector<HTMLElement>('form [aria-invalid="true"]')?.focus();
  });
}
