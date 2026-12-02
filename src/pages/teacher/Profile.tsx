import { textVariants } from '@/components/ui/typography';
import { useState, type FormEvent, type ReactNode } from 'react';
import { useNavigate } from 'react-router';
import { CircleCheck } from 'lucide-react';
import { FormError, TextInputField } from '../../components/AuthFields';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';
import { Badge } from '@/components/ui/badge';
import { FieldGroup } from '@/components/ui/field';
import { Alert, AlertTitle } from '@/components/ui/alert';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { TeacherLayout } from '../../components/TeacherLayout';
import { t } from '../../lib/i18n';
import { supabase, useSession } from '../../lib/supabase';
import { deleteAccount, inviteTeacher, revokeInvitation, updateProfileName, useInvitations, useProfile, type AccountError } from '../../lib/teacher';

/** A Profil szakaszai: balra cím és magyarázat, jobbra a műveletek. */
function Section({ id, title, help, children }: { id: string; title: string; help: string; children: ReactNode }) {
  return (
    <section className="grid gap-group md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] md:gap-section" aria-labelledby={id}>
      <div className="flex flex-col gap-row">
        <h2 id={id} className={textVariants({ role: 'heading' })}>
          {title}
        </h2>
        <p className="text-base text-muted-foreground">{help}</p>
      </div>
      <div className="flex min-w-0 flex-col gap-related">{children}</div>
    </section>
  );
}

/** Profil (14): adatok, kolléga meghívása, első lépések, kijelentkezés, fiók törlése. */
export function Profile() {
  const navigate = useNavigate();
  const session = useSession();
  const profile = useProfile();
  const [invitations, reloadInvitations] = useInvitations();

  const [typedName, setName] = useState<string | null>(null);
  const name = typedName ?? profile?.name ?? '';
  const [nameState, setNameState] = useState<'idle' | 'saving' | 'saved' | 'error' | 'empty'>('idle');

  const [revoking, setRevoking] = useState<string | null>(null);
  const [revokeError, setRevokeError] = useState(false);
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteState, setInviteState] = useState<{ sent?: string; error?: AccountError; pending?: boolean }>({});

  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleteError, setDeleteError] = useState(false);
  const [deleting, setDeleting] = useState(false);

  async function saveName(e: FormEvent) {
    e.preventDefault();
    if (!session) return;
    if (!name.trim()) return setNameState('empty');
    setNameState('saving');
    try {
      await updateProfileName(session.user.id, name);
      setNameState('saved');
    } catch {
      setNameState('error');
    }
  }

  async function revoke(id: string) {
    setRevoking(id);
    setRevokeError(false);
    const ok = await revokeInvitation(id);
    setRevoking(null);
    if (!ok) return setRevokeError(true);
    reloadInvitations();
  }

  async function invite(e: FormEvent) {
    e.preventDefault();
    const email = inviteEmail.trim();
    setInviteState({ pending: true });
    const error = await inviteTeacher(email);
    if (error) return setInviteState({ error });
    setInviteState({ sent: email });
    setInviteEmail('');
    reloadInvitations();
  }

  async function removeAccount() {
    setDeleting(true);
    const error = await deleteAccount();
    if (error) {
      setDeleting(false);
      setDeleteError(true);
      return;
    }
    // Előbb a galériára, különben a kijelentkezés miatt a védett oldal a belépésre irányítana.
    navigate('/', { replace: true });
    await supabase.auth.signOut();
  }

  return (
    <TeacherLayout documentTitle={t('teacher.profile.documentTitle')}>
      <header data-page-header className="md:min-h-(--page-head-h) flex max-w-2xl flex-col justify-center gap-tight">
        <h1 className={textVariants({ role: 'title' })}>{t('teacher.profile.title')}</h1>
        <p className="text-lg text-muted-foreground">{t('teacher.profile.subtitle')}</p>
      </header>

      {/* A szakaszokat csak a térköz választja el (elválasztó vonal nélkül). */}
      <div className="mt-group flex flex-col gap-section">
        <Section id="profile-data" title={t('teacher.profile.dataTitle')} help={t('teacher.profile.dataHelp')}>
          <form className="flex flex-col gap-6" onSubmit={saveName} noValidate>
            <FieldGroup className="gap-6">
              <TextInputField
                label={t('teacher.profile.name')}
                value={name}
                onChange={(v) => {
                  setName(v);
                  setNameState('idle');
                }}
                error={nameState === 'empty' ? t('teacher.profile.nameRequired') : undefined}
                autoComplete="name"
              />
              {/* Letiltva a helyén, mellette az ok: a cím módosításához megerősítő levél kell. */}
              <TextInputField
                label={t('teacher.profile.email')}
                value={profile?.email ?? ''}
                onChange={() => undefined}
                description={t('teacher.profile.emailLocked')}
                isReadOnly
              />
              <div className="flex flex-wrap items-center gap-4">
                <Button type="submit" isDisabled={nameState === 'saving'}>
                  {nameState === 'saving' && <Spinner data-icon="inline-start" />}
                  {t('teacher.profile.save')}
                </Button>
                <span role="status" className="text-base font-semibold text-accent-text">
                  {nameState === 'saved' && t('teacher.profile.saved')}
                </span>
              </div>
              {nameState === 'error' && <FormError message={t('teacher.profile.saveError')} />}
            </FieldGroup>
          </form>
        </Section>

        <Section id="profile-invite" title={t('teacher.profile.inviteTitle')} help={t('teacher.profile.inviteHelp')}>
          <form onSubmit={invite} noValidate>
            <FieldGroup className="gap-6">
              <TextInputField
                label={t('teacher.profile.inviteEmail')}
                type="email"
                placeholder={t('auth.emailPlaceholder')}
                value={inviteEmail}
                onChange={(v) => {
                  setInviteEmail(v);
                  setInviteState({});
                }}
                error={inviteState.error === 'invalid_email' ? t('teacher.profile.inviteErrors.invalid_email') : undefined}
              />
              <div>
                <Button type="submit" variant="outline" isDisabled={inviteState.pending}>
                  {inviteState.pending && <Spinner data-icon="inline-start" />}
                  {t('teacher.profile.inviteSend')}
                </Button>
              </div>
              {/* Élő régió: üresen nem foglal helyet az elrendezésben (display: contents), a bejelentés megmarad. */}
              <div role="status" className="contents">
                {inviteState.sent && (
                  <Alert>
                    <CircleCheck aria-hidden="true" />
                    <AlertTitle>{t('teacher.profile.inviteSent', { email: inviteState.sent })}</AlertTitle>
                  </Alert>
                )}
              </div>
              {inviteState.error && inviteState.error !== 'invalid_email' && (
                <FormError message={t(`teacher.profile.inviteErrors.${inviteState.error}`)} />
              )}
            </FieldGroup>
          </form>
          {invitations.length > 0 && (
            <div className="flex flex-col gap-4">
              <h3 className={textVariants({ role: 'subheading' })}>{t('teacher.profile.invitedTitle')}</h3>
              <ul className="flex flex-col gap-2">
                {invitations.map((i) => (
                  <li key={i.id} className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-card px-6 py-4">
                    <div className="flex min-w-0 flex-col gap-1">
                      <span className="truncate font-semibold">{i.email}</span>
                      <span className="flex flex-wrap items-center gap-2 text-base text-muted-foreground">
                        {new Date(i.createdAt).toLocaleDateString('hu-HU')}
                        <Badge variant={i.accepted ? 'default' : 'secondary'}>
                          {i.accepted ? t('teacher.profile.invitedAccepted') : t('teacher.profile.invitedPending')}
                        </Badge>
                      </span>
                    </div>
                    {!i.accepted && (
                      <Button
                        variant="ghost"
                        isDisabled={revoking === i.id}
                        aria-label={t('teacher.profile.invitedRevokeLabel', { email: i.email })}
                        onPress={() => revoke(i.id)}
                      >
                        {revoking === i.id && <Spinner data-icon="inline-start" />}
                        {t('teacher.profile.invitedRevoke')}
                      </Button>
                    )}
                  </li>
                ))}
              </ul>
              {revokeError && <FormError message={t('teacher.profile.invitedRevokeError')} />}
            </div>
          )}
        </Section>

        <Section id="profile-onboarding" title={t('teacher.profile.onboardingTitle')} help={t('teacher.profile.onboardingHelp')}>
          <div>
            <Button variant="outline" onPress={() => navigate('/minta')}>
              {t('teacher.profile.onboardingButton')}
            </Button>
          </div>
        </Section>

        <Section id="profile-signout" title={t('teacher.profile.signOutTitle')} help={t('teacher.profile.signOutHelp')}>
          <div>
            <Button variant="outline" onPress={() => void supabase.auth.signOut()}>
              {t('teacher.profile.signOut')}
            </Button>
          </div>
        </Section>

        <Section id="profile-delete" title={t('teacher.profile.deleteTitle')} help={t('teacher.profile.deleteHelp')}>
          <div>
            <Button variant="destructive" onPress={() => setConfirmDelete(true)}>
              {t('teacher.profile.deleteButton')}
            </Button>
          </div>
          {deleteError && <FormError message={t('teacher.profile.deleteError')} />}
        </Section>
      </div>

      <AlertDialog isOpen={confirmDelete} onOpenChange={setConfirmDelete} size="sm">
        <AlertDialogHeader>
          <AlertDialogTitle>{t('teacher.profile.deleteConfirmTitle')}</AlertDialogTitle>
          <AlertDialogDescription>{t('teacher.profile.deleteConfirmText')}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>{t('teacher.profile.cancel')}</AlertDialogCancel>
          <AlertDialogAction variant="destructive" isDisabled={deleting} onPress={() => void removeAccount()}>
            {t('teacher.profile.deleteConfirm')}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialog>
    </TeacherLayout>
  );
}
