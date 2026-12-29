import AsyncStorage from "@react-native-async-storage/async-storage";
import { createContext, type ReactNode, useContext, useEffect, useMemo, useState } from "react";
import {
  buildHistory,
  buildWeeks,
  type DemoMember,
  type DemoSettings,
  type DemoState,
  INITIAL_STATE,
  type LoggedWorkout,
  parseState,
} from "@/lib/workouts";

const STORAGE_KEY = "gymmy.demo.v1";

interface DemoStore extends DemoState {
  /** False until saved data has been read from the phone. */
  hydrated: boolean;
  logWorkout: (workout: Omit<LoggedWorkout, "id">) => void;
  removeWorkout: (id: string) => void;
  updateSettings: (changes: Partial<DemoSettings>) => void;
  /** Opens a demo session. With remember off, it ends when the app closes. */
  signIn: (member: DemoMember, remember: boolean) => void;
  signOut: () => void;
  updateMember: (member: DemoMember) => void;
  reset: () => void;
}

const DemoContext = createContext<DemoStore | null>(null);

/** Demo data kept only on this phone. Nothing is sent to a server. */
export function DemoProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState(INITIAL_STATE);
  const [remember, setRemember] = useState(true);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((raw) => setState(parseState(raw)))
      .catch((error) => console.warn("Could not read saved data", error))
      .finally(() => setHydrated(true));
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    const saved = remember ? state : { ...state, member: null, signedIn: false };
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(saved)).catch((error) =>
      console.warn("Could not save data", error)
    );
  }, [hydrated, remember, state]);

  const store = useMemo<DemoStore>(
    () => ({
      ...state,
      hydrated,
      logWorkout: (workout) => {
        const id = `log-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
        setState((current) => ({ ...current, workouts: [{ ...workout, id }, ...current.workouts] }));
      },
      removeWorkout: (id) =>
        setState((current) => ({ ...current, workouts: current.workouts.filter((workout) => workout.id !== id) })),
      updateSettings: (changes) =>
        setState((current) => ({ ...current, settings: { ...current.settings, ...changes } })),
      signIn: (member, keep) => {
        setRemember(keep);
        setState((current) => ({ ...current, member, signedIn: true }));
      },
      signOut: () => {
        setRemember(true);
        setState((current) => ({ ...current, member: null, signedIn: false }));
      },
      updateMember: (member) => setState((current) => ({ ...current, member })),
      reset: () => {
        setRemember(true);
        setState(INITIAL_STATE);
      },
    }),
    [hydrated, state]
  );

  return <DemoContext.Provider value={store}>{children}</DemoContext.Provider>;
}

export function useDemoStore(): DemoStore {
  const store = useContext(DemoContext);
  if (!store) throw new Error("useDemoStore must be used inside DemoProvider");
  return store;
}

/** Weekly totals and history, derived from samples plus logged workouts. */
export function useTraining() {
  const { workouts, settings } = useDemoStore();
  return { weeks: buildWeeks(workouts, settings), history: buildHistory(workouts, settings) };
}
