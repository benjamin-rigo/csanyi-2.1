import { useLayoutEffect } from 'react';

/** A pedagógus oldal sötét: a dokumentumra kerül, így az ablakok és lenyílók (portálok) is sötétek. */
export function useDarkMode() {
  useLayoutEffect(() => {
    const root = document.documentElement;
    root.classList.add('dark');
    return () => root.classList.remove('dark');
  }, []);
}
