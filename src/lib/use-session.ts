"use client";

import { useSyncExternalStore } from "react";
import { authService } from "@/core/services";
import { SERVER_SESSION_SNAPSHOT } from "@/core/services/demo-auth-service";
import { AuthSession } from "@/core/models/user";

const subscribe = (listener: () => void) => authService.subscribe(listener);
const getSnapshot = () => authService.getSession();
const getServerSnapshot = () => SERVER_SESSION_SNAPSHOT;

/** Current (frontend demo) session, kept in sync across tabs. */
export function useSession(): AuthSession {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

const noopSubscribe = () => () => {};

/** False during server render and hydration, true afterwards. */
export function useHydrated(): boolean {
  return useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false
  );
}
