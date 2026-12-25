import {
  createContext,
  useContext,
  useLayoutEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

/*
 * HER CRISIS CARD IS FIRST ON HER SCREEN (push D2, 24 Dec 2026). Every page's band (`components/farm/PagePurpose.tsx`) is
 * drawn by her root above the page; a crisis card (AIAIC's `CrisisCard`, the plant check's `PlantCrisisCard`) says it is
 * on her screen, and the band steps aside while one shows, so nothing of the page comes before the card. The card's
 * words, calls and order are as before; it only says it is there.
 */

const Mark = createContext<((delta: 1 | -1) => void) | null>(null);
const Shown = createContext(false);

/** Her root's scope: counts the crisis cards on her screen. */
export function CrisisOnScreenScope({ children }: { children: ReactNode }) {
  const [count, setCount] = useState(0);
  const mark = useMemo(() => (delta: 1 | -1) => setCount((n) => Math.max(0, n + delta)), []);
  return (
    <Mark.Provider value={mark}>
      <Shown.Provider value={count > 0}>{children}</Shown.Provider>
    </Mark.Provider>
  );
}

/** Called by a crisis card: it is on her screen from before its first paint until it goes. */
export function useMarkCrisisOnScreen() {
  const mark = useContext(Mark);
  useLayoutEffect(() => {
    if (!mark) return;
    mark(1);
    return () => mark(-1);
  }, [mark]);
}

/** True while a crisis card is on her screen. */
export const useCrisisOnScreen = () => useContext(Shown);
