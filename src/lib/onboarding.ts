import { useCallback, useEffect, useState } from 'react';
import type { Selection } from '../components/editor/SoundsPanel';
import type { EditorProject } from './editor';
import { supabase, useSession } from './supabase';

/** A túra állapota a profilban: kész-e (vagy elrejtette), és melyik projekten fut. */
export interface OnboardingState {
  done: boolean;
  tourProjectId: string | null;
}

export const ONBOARDING_DONE = 6;

export function useOnboarding(): [OnboardingState | null, () => void] {
  const session = useSession();
  const userId = session?.user.id;
  const [state, setState] = useState<OnboardingState | null>(null);
  const [version, setVersion] = useState(0);
  const reload = useCallback(() => setVersion((v) => v + 1), []);
  useEffect(() => {
    if (!userId) return;
    let alive = true;
    void supabase
      .from('profiles')
      .select('onboarding_step, practice_project_id')
      .eq('id', userId)
      .single()
      .then(
        ({ data }) =>
          alive &&
          data &&
          setState({ done: data.onboarding_step >= ONBOARDING_DONE, tourProjectId: data.practice_project_id }),
      );
    return () => {
      alive = false;
    };
  }, [userId, version]);
  return [state, reload];
}

/** A túra 8 lépése; az utolsó a „Kész” üzenet, ami akkor jön, ha az első 7 teljesült. */
export const TOUR_STEPS = 8;

const tourKey = (kind: 'started' | 'previewed', projectId: string) => `szinhang.tour.${kind}.${projectId}`;
export const markTour = (kind: 'started' | 'previewed', projectId: string) => localStorage.setItem(tourKey(kind, projectId), '1');
const tourMark = (kind: 'started' | 'previewed', projectId: string) => localStorage.getItem(tourKey(kind, projectId)) === '1';

/**
 * Az onboarding-túra lépései (döntés 2026-12-02, V2: lépéslista a panelben). Mindegyik akkor teljesül, amikor a pedagógus
 * tényleg megcsinálja: 1 Kezdjük, 2 hangmező rajzolva, 3 neve, 4 hangja, 5 leírása, 6 háttérhang, 7 előnézet.
 * A visszaadott tömb i. eleme: kész-e az (i+1). lépés.
 */
export function tourSteps(project: EditorProject): boolean[] {
  const field = project.fields.find((f) => f.polygons.length > 0);
  return [
    tourMark('started', project.id),
    Boolean(field),
    Boolean(field?.name.trim()),
    Boolean(field?.sounds.length),
    Boolean(field?.description.trim()),
    project.backgrounds.length > 0,
    tourMark('previewed', project.id),
  ];
}

/** A szerkesztő eleme, amely a túrában kiemelést kap. */
export type Guide = 'canvas' | 'tab-sounds' | 'back' | 'row' | 'name' | 'description' | 'add-sound' | 'add-background' | 'preview';

/**
 * A mostani lépés eleme. Ha a panel máshol áll, az odavezető elemet adja (Hangok fül, a hangmező sora, vissza gomb).
 * `field`: az első megrajzolt hangmező, a `row` kiemelés ennek a sorára vonatkozik.
 */
export function guideTarget(
  project: EditorProject,
  steps: boolean[],
  tab: string,
  selection: Selection,
): { guide: Guide; field?: string } | null {
  const step = steps.findIndex((s) => !s);
  if (step <= 0) return null;
  if (step === 1) return { guide: 'canvas' };
  if (step === 6) return { guide: 'preview' };
  if (tab !== 'sounds') return { guide: 'tab-sounds' };
  if (step === 5) return { guide: selection ? 'back' : 'add-background' };
  const field = project.fields.find((f) => f.polygons.length > 0)!;
  if (selection?.kind !== 'field' || selection.id !== field.id) return { guide: selection ? 'back' : 'row', field: field.id };
  if (step === 2) return { guide: 'name' };
  if (step === 3) return { guide: 'add-sound' };
  return { guide: 'description' };
}

/** A túra projektje: az első saját projekt, amit a pedagógus a túra alatt megnyit (a profil practice_project_id oszlopa tárolja). */
export async function bindTourProject(userId: string, projectId: string) {
  await supabase.from('profiles').update({ practice_project_id: projectId }).eq('id', userId);
}

/** A túra újraindítása (Súgó): a következő megnyitott saját projektnél újra indul. */
export async function restartTour(userId: string) {
  await supabase.from('profiles').update({ onboarding_step: 0, practice_project_id: null }).eq('id', userId);
}

export async function completeOnboarding(userId: string) {
  await supabase.from('profiles').update({ onboarding_step: ONBOARDING_DONE }).eq('id', userId);
}
