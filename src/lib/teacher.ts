import { useCallback, useEffect, useState } from 'react';
import { supabase, useSession } from './supabase';

export type Visibility = 'private' | 'link' | 'review' | 'gallery';

export interface ProjectSummary {
  id: string;
  title: string;
  imagePath: string | null;
  /** Kis kép a kártyához; ha nincs, a teljes kép látszik. */
  thumbPath: string | null;
  visibility: Visibility;
  /** Az Első lépések gyakorló projektje. */
  isPractice: boolean;
  fieldCount: number;
  updatedAt: string;
}

export interface Profile {
  id: string;
  name: string;
  email: string;
}

/** A bejelentkezett pedagógus profilja (név a Fiók beállításából). */
/** Az utolsó ismert profil: oldalváltáskor az oldalsáv alja nem villan, amíg az új lekérés tart. */
// A munkamenet idejére megjegyezve: oldalfrissítéskor sem ugrik a menü.
let knownProfile: Profile | null = JSON.parse(sessionStorage.getItem('szinhang.profile') ?? 'null');

export function useProfile(): Profile | null {
  const session = useSession();
  const userId = session?.user.id;
  const email = session?.user.email ?? '';
  const [profile, setProfile] = useState<Profile | null>(() => (knownProfile && knownProfile.id === userId ? knownProfile : null));
  useEffect(() => {
    if (!userId) return;
    let alive = true;
    void supabase
      .from('profiles')
      .select('id, name')
      .eq('id', userId)
      .single()
      .then(({ data }) => {
        if (!data) return;
        knownProfile = { ...data, email };
        sessionStorage.setItem('szinhang.profile', JSON.stringify(knownProfile));
        if (alive) setProfile(knownProfile);
      });
    return () => {
      alive = false;
    };
  }, [userId, email]);
  return profile;
}

type Load<T> = { status: 'loading' } | { status: 'error' } | { status: 'ready'; data: T };

/** A saját projektek, legutóbb módosított elöl. */
export function useMyProjects(): [Load<ProjectSummary[]>, () => void] {
  const session = useSession();
  const userId = session?.user.id;
  const [state, setState] = useState<Load<ProjectSummary[]>>({ status: 'loading' });
  const [version, setVersion] = useState(0);
  const reload = useCallback(() => setVersion((v) => v + 1), []);
  useEffect(() => {
    if (!userId) return;
    let alive = true;
    void supabase
      .from('projects')
      .select('id, title, image_path, thumb_path, visibility, is_practice, updated_at, fields(count)')
      .eq('owner_id', userId)
      .order('updated_at', { ascending: false })
      .then(({ data, error }) => {
        if (!alive) return;
        if (error || !data) return setState({ status: 'error' });
        setState({
          status: 'ready',
          data: data.map((p) => ({
            id: p.id,
            title: p.title,
            imagePath: p.image_path,
            thumbPath: p.thumb_path,
            visibility: p.visibility,
            isPractice: p.is_practice,
            fieldCount: (p.fields as unknown as { count: number }[])[0]?.count ?? 0,
            updatedAt: p.updated_at,
          })),
        });
      });
    return () => {
      alive = false;
    };
  }, [userId, version]);
  return [state, reload];
}

export const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

/** Fájl feltöltése a pedagógus saját mappájába; a nyilvános URL-t adja vissza. */
export async function uploadFile(bucket: 'images' | 'sounds', userId: string, file: Blob, ext: string): Promise<string> {
  const path = `${userId}/${crypto.randomUUID()}.${ext}`;
  const { error } = await supabase.storage.from(bucket).upload(path, file, { contentType: file.type || undefined });
  if (error) throw error;
  return supabase.storage.from(bucket).getPublicUrl(path).data.publicUrl;
}

/** A bélyegkép szélessége és minősége: a public/media kézi `-tile.webp` képeivel egyezik. */
const THUMB_WIDTH = 800;
const THUMB_QUALITY = 0.7;

function encode(canvas: HTMLCanvasElement, type: string): Promise<Blob | null> {
  return new Promise((resolve) => canvas.toBlob(resolve, type, THUMB_QUALITY));
}

/** Kicsinyített másolat a böngészőben (a Supabase képátalakítása fizetős). WebP, ahol a böngésző nem tud, JPG. */
async function makeThumb(bitmap: ImageBitmap): Promise<Blob | null> {
  const scale = Math.min(1, THUMB_WIDTH / bitmap.width);
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext('2d')?.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  const webp = await encode(canvas, 'image/webp');
  // A régebbi Safari WebP helyett PNG-t ad vissza; az nagyobb lenne a JPG-nél.
  return webp?.type === 'image/webp' ? webp : encode(canvas, 'image/jpeg');
}

export interface UploadedImage {
  imagePath: string;
  /** Null, ha a kicsinyítés nem sikerült: ilyenkor a teljes kép a tartalék. */
  thumbPath: string | null;
  width: number;
  height: number;
}

/** Projektkép feltöltése a bélyegképével együtt. */
export async function uploadImage(userId: string, image: File): Promise<UploadedImage> {
  const bitmap = await createImageBitmap(image);
  const { width, height } = bitmap;
  const thumb = await makeThumb(bitmap).finally(() => bitmap.close());
  const ext = image.type.split('/')[1].replace('jpeg', 'jpg');
  const [imagePath, thumbPath] = await Promise.all([
    uploadFile('images', userId, image, ext),
    thumb ? uploadFile('images', userId, thumb, thumb.type.split('/')[1].replace('jpeg', 'jpg')) : null,
  ]);
  return { imagePath, thumbPath, width, height };
}

/** Új projekt képpel és címmel; privátként jön létre. Az új projekt azonosítóját adja vissza. */
export async function createProject(userId: string, image: File, title: string): Promise<string> {
  const { imagePath, thumbPath, width, height } = await uploadImage(userId, image);
  const { data, error } = await supabase
    .from('projects')
    .insert({ owner_id: userId, title: title.trim(), image_path: imagePath, thumb_path: thumbPath, image_width: width, image_height: height })
    .select('id')
    .single();
  if (error) throw error;
  return data.id;
}

export interface Invitation {
  id: string;
  email: string;
  createdAt: string;
  /** A meghívott már belépett a linkkel; ilyenkor nem vonható vissza. */
  accepted: boolean;
}

/** A saját meghívások, legújabb elöl. */
export function useInvitations(): [Invitation[], () => void] {
  const session = useSession();
  const userId = session?.user.id;
  const [list, setList] = useState<Invitation[]>([]);
  const [version, setVersion] = useState(0);
  const reload = useCallback(() => setVersion((v) => v + 1), []);
  useEffect(() => {
    if (!userId) return;
    let alive = true;
    void supabase
      .rpc('my_invitations')
      .then(
        ({ data }) =>
          alive &&
          data &&
          setList(
            (data as { id: string; email: string; created_at: string; accepted: boolean }[]).map((r) => ({
              id: r.id,
              email: r.email,
              createdAt: r.created_at,
              accepted: r.accepted,
            })),
          ),
      );
    return () => {
      alive = false;
    };
  }, [userId, version]);
  return [list, reload];
}

export async function updateProfileName(userId: string, name: string) {
  const { error } = await supabase.from('profiles').update({ name: name.trim() }).eq('id', userId);
  if (error) throw error;
  await supabase.auth.updateUser({ data: { name: name.trim() } });
}

/** Függő meghívó visszavonása: a még be nem lépett fiók törlődik, a link érvénytelen lesz. */
export async function revokeInvitation(id: string): Promise<boolean> {
  const { error } = await supabase.rpc('revoke_invitation', { p_id: id });
  return !error;
}

export type AccountError = 'invalid_email' | 'email_exists' | 'limit' | 'unauthorized' | 'other';

/** Fiókműveletek a teacher-account függvényen át (a rendszergazdai kulcs ott marad). */
async function accountAction(body: Record<string, unknown>): Promise<AccountError | null> {
  const { error } = await supabase.functions.invoke('teacher-account', { body });
  if (!error) return null;
  // A függvény hibakódját a válasz törzse hordozza.
  const context = (error as { context?: Response }).context;
  const code = await context?.json().then((b: { error?: string }) => b.error).catch(() => undefined);
  return (['invalid_email', 'email_exists', 'limit', 'unauthorized'] as const).find((c) => c === code) ?? 'other';
}

/** Kolléga meghívása: a levélben kapott link a Fiók beállítására visz. */
export function inviteTeacher(email: string) {
  return accountAction({ action: 'invite', email, redirectTo: new URL(import.meta.env.BASE_URL, window.location.origin).href });
}

/** Hozzáférés kérése (nyilvános): a válasz nem árulja el, volt-e már kérés vagy fiók ezzel a címmel. */
export async function requestAccess(r: { name: string; email: string; school: string; message: string }): Promise<'rate_limit' | 'other' | null> {
  const { error } = await supabase.rpc('request_access', { p_name: r.name, p_email: r.email, p_school: r.school, p_message: r.message });
  if (!error) return null;
  return error.code === '54000' ? 'rate_limit' : 'other';
}

export function deleteAccount() {
  return accountAction({ action: 'delete' });
}
