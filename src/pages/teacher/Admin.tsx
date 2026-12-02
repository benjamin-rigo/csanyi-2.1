import { textVariants } from '@/components/ui/typography';
import { useState } from 'react';
import { useSearchParams } from 'react-router';
import {
  AlertDialog,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';
import { Badge } from '@/components/ui/badge';
import { Empty, EmptyDescription } from '@/components/ui/empty';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { TextAreaField } from '../../components/AuthFields';
import { TeacherLayout } from '../../components/TeacherLayout';
import {
  deleteAccountAsAdmin,
  resolveAccessRequest,
  useAccessRequests,
  useAdminAccounts,
  useIsAdmin,
  type AccessRequest,
  type AdminAccount,
} from '../../lib/admin';
import { t } from '../../lib/i18n';
import { useSession } from '../../lib/supabase';
import { inviteTeacher } from '../../lib/teacher';
import { ErrorAlert, GalleryAdminPanel } from './GalleryAdmin';
import { EMPTY, H2, ROW, SECTION } from './adminStyles';

type Tab = 'accounts' | 'gallery';

/** Admin (döntésnapló, 2026-11-18): Fiókok és Galéria fül, csak adminnak. A fül az URL-ben van (?ful=galeria). */
export function Admin() {
  const isAdmin = useIsAdmin();
  const [params, setParams] = useSearchParams();
  const tab: Tab = params.get('ful') === 'galeria' ? 'gallery' : 'accounts';

  return (
    <TeacherLayout documentTitle={t('admin.documentTitle')}>
      <header data-page-header className="md:min-h-(--page-head-h) flex max-w-2xl flex-col justify-center gap-tight">
        <h1 className={textVariants({ role: 'title' })}>{t('admin.title')}</h1>
        {isAdmin === false && <p className="text-lg text-muted-foreground">{t('admin.notAdmin')}</p>}
      </header>
      {isAdmin && (
        <Tabs
          className="mt-group gap-8"
          selectedKey={tab}
          onSelectionChange={(key) => setParams(key === 'gallery' ? { ful: 'galeria' } : {}, { replace: true })}
        >
          <TabsList aria-label={t('admin.tabsLabel')}>
            <TabsTrigger id="accounts">{t('admin.tabs.accounts')}</TabsTrigger>
            <TabsTrigger id="gallery">{t('admin.tabs.gallery')}</TabsTrigger>
          </TabsList>
          <TabsContent id="accounts" className="flex flex-col gap-12">
            <AccountsPanel />
          </TabsContent>
          <TabsContent id="gallery" className="flex flex-col gap-12">
            <GalleryAdminPanel />
          </TabsContent>
        </Tabs>
      )}
    </TeacherLayout>
  );
}

function AccountsPanel() {
  const session = useSession();
  const [accounts, reload] = useAdminAccounts();
  const [target, setTarget] = useState<AdminAccount | null>(null);
  const [reason, setReason] = useState('');
  const [reasonMissing, setReasonMissing] = useState(false);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [status, setStatus] = useState('');

  const label = (a: AdminAccount) => a.name || a.email;

  async function remove(account: AdminAccount, why: string) {
    setBusy(account.id);
    setError('');
    try {
      await deleteAccountAsAdmin(account.id, why);
      setTarget(null);
      setStatus(t(account.pending ? 'admin.accounts.revoked' : 'admin.accounts.deleted', { name: label(account) }));
      reload();
    } catch {
      setError(t('admin.actionError'));
    } finally {
      setBusy(null);
    }
  }

  function openDelete(account: AdminAccount) {
    setReason('');
    setReasonMissing(false);
    setError('');
    setTarget(account);
  }

  function confirmDelete() {
    if (!target) return;
    if (!reason.trim()) return setReasonMissing(true);
    void remove(target, reason.trim());
  }

  if (accounts.status === 'loading') return null;
  if (accounts.status === 'error') return <p role="alert">{t('admin.accounts.loadError')}</p>;

  const pending = accounts.data.filter((a) => a.pending);
  const active = accounts.data.filter((a) => !a.pending);
  const date = (iso: string | null) => (iso ? new Date(iso).toLocaleDateString('hu-HU') : t('admin.accounts.never'));

  const row = (a: AdminAccount) => {
    const self = a.id === session?.user.id;
    return (
      <li key={a.id} className={ROW}>
        <div className="flex min-w-0 flex-col gap-1">
          <span className="flex flex-wrap items-center gap-2 font-semibold">
            {a.name || a.email}
            {a.isAdmin && <Badge>{t('admin.accounts.adminChip')}</Badge>}
            {self && <Badge variant="secondary">{t('admin.accounts.youChip')}</Badge>}
          </span>
          {a.name && <span className="truncate text-base">{a.email}</span>}
          <span className="text-base text-muted-foreground">
            {a.pending
              ? t('admin.accounts.pendingMeta', { date: date(a.createdAt), by: a.invitedBy ?? t('admin.accounts.unknown') })
              : t('admin.accounts.activeMeta', {
                  created: date(a.createdAt),
                  last: date(a.lastSignInAt),
                  count: a.projectCount,
                })}
            {!a.pending && a.invitedBy && ` · ${t('admin.accounts.invitedBy', { by: a.invitedBy })}`}
          </span>
        </div>
        {!a.isAdmin && !self && (
          <Button
            variant={a.pending ? 'ghost' : 'destructive'}
            isDisabled={busy === a.id}
            aria-label={t(a.pending ? 'admin.accounts.revokeLabel' : 'admin.accounts.deleteLabel', { name: label(a) })}
            onPress={() => (a.pending ? void remove(a, '') : openDelete(a))}
          >
            {busy === a.id && <Spinner data-icon="inline-start" />}
            {t(a.pending ? 'admin.accounts.revoke' : 'admin.accounts.delete')}
          </Button>
        )}
      </li>
    );
  };

  return (
    <>
      <p className="max-w-3xl text-lg text-muted-foreground">{t('admin.accounts.intro')}</p>
      {error && !target && <ErrorAlert message={error} />}

      <RequestsSection onInvited={reload} onStatus={setStatus} />

      <section className={SECTION} aria-labelledby="admin-active">
        <h2 id="admin-active" className={H2}>
          {t('admin.accounts.activeTitle', { count: active.length })}
        </h2>
        <ul className="flex flex-col gap-2">{active.map(row)}</ul>
      </section>

      <section className={SECTION} aria-labelledby="admin-pending">
        <h2 id="admin-pending" className={H2}>
          {t('admin.accounts.pendingTitle', { count: pending.length })}
        </h2>
        {pending.length === 0 ? (
          <Empty className={EMPTY}>
            <EmptyDescription>{t('admin.accounts.pendingEmpty')}</EmptyDescription>
          </Empty>
        ) : (
          <ul className="flex flex-col gap-2">{pending.map(row)}</ul>
        )}
      </section>

      <p className="sr-only" role="status">
        {status}
      </p>

      <AlertDialog isOpen={target !== null} onOpenChange={(o) => !o && setTarget(null)}>
        {target && (
          <>
            <AlertDialogHeader>
              <AlertDialogTitle>{t('admin.accounts.deleteTitle', { name: label(target) })}</AlertDialogTitle>
              <AlertDialogDescription>{t('admin.accounts.deleteText', { count: target.projectCount })}</AlertDialogDescription>
            </AlertDialogHeader>
            <TextAreaField
              label={t('admin.accounts.reason')}
              value={reason}
              onChange={(v) => {
                setReason(v);
                setReasonMissing(false);
              }}
              description={t('admin.accounts.reasonHelp')}
              error={reasonMissing ? t('admin.accounts.reasonMissing') : undefined}
            />
            {error && <ErrorAlert message={error} />}
            <AlertDialogFooter>
              <Button variant="outline" slot="close">
                {t('admin.cancel')}
              </Button>
              <Button variant="destructive" isDisabled={busy === target.id} onPress={confirmDelete}>
                {busy === target.id && <Spinner data-icon="inline-start" />}
                {t('admin.accounts.deleteConfirm')}
              </Button>
            </AlertDialogFooter>
          </>
        )}
      </AlertDialog>
    </>
  );
}

/** Hozzáférési kérések: meghívás (a teacher-account függvényen át, mint a Profilból) vagy elutasítás; utána a kérés törlődik. */
function RequestsSection({ onInvited, onStatus }: { onInvited: () => void; onStatus: (message: string) => void }) {
  const [requests, reload] = useAccessRequests();
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState('');

  async function handle(r: AccessRequest, invite: boolean) {
    setBusy(r.id);
    setError('');
    try {
      if (invite) {
        const failed = await inviteTeacher(r.email);
        if (failed) return setError(t(`teacher.profile.inviteErrors.${failed}`));
      }
      await resolveAccessRequest(r.id);
      onStatus(
        invite
          ? t('admin.accounts.invited', { email: r.email })
          : t(r.hasAccount ? 'admin.accounts.closed' : 'admin.accounts.declined', { name: r.name }),
      );
      reload();
      if (invite) onInvited();
    } catch {
      setError(t('admin.actionError'));
    } finally {
      setBusy(null);
    }
  }

  if (requests.status === 'loading') return null;
  const count = requests.status === 'ready' ? requests.data.length : 0;
  const date = (iso: string) => new Date(iso).toLocaleDateString('hu-HU');

  return (
    <section className={SECTION} aria-labelledby="admin-requests">
      <h2 id="admin-requests" className={H2}>
        {t('admin.accounts.requestsTitle', { count })}
      </h2>
      {error && <ErrorAlert message={error} />}
      {requests.status === 'error' ? (
        <p role="alert">{t('admin.accounts.requestsLoadError')}</p>
      ) : count === 0 ? (
        <Empty className={EMPTY}>
          <EmptyDescription>{t('admin.accounts.requestsEmpty')}</EmptyDescription>
        </Empty>
      ) : (
        <ul className="flex flex-col gap-2">
          {requests.data.map((r) => (
            <li key={r.id} className={ROW}>
              <div className="flex min-w-0 flex-col gap-1">
                <span className="flex flex-wrap items-center gap-2 font-semibold">
                  {r.name}
                  {r.hasAccount && <Badge variant="secondary">{t('admin.accounts.hasAccountChip')}</Badge>}
                </span>
                <span className="truncate text-base">{r.email}</span>
                <span className="text-base text-muted-foreground">{t('admin.accounts.requestMeta', { school: r.school, date: date(r.createdAt) })}</span>
                {r.message && <p className="mt-1 max-w-prose text-base">{r.message}</p>}
              </div>
              <div className="flex flex-wrap gap-2">
                {r.hasAccount ? (
                  <Button
                    variant="ghost"
                    isDisabled={busy === r.id}
                    aria-label={t('admin.accounts.closeLabel', { name: r.name })}
                    onPress={() => void handle(r, false)}
                  >
                    {t('admin.accounts.close')}
                  </Button>
                ) : (
                  <>
                    <Button
                      variant="ghost"
                      isDisabled={busy === r.id}
                      aria-label={t('admin.accounts.declineLabel', { name: r.name })}
                      onPress={() => void handle(r, false)}
                    >
                      {t('admin.accounts.decline')}
                    </Button>
                    <Button
                      variant="outline"
                      isDisabled={busy === r.id}
                      aria-label={t('admin.accounts.inviteLabel', { name: r.name })}
                      onPress={() => void handle(r, true)}
                    >
                      {busy === r.id && <Spinner data-icon="inline-start" />}
                      {t('admin.accounts.invite')}
                    </Button>
                  </>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
