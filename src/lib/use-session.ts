"use client";

import { useEffect, useSyncExternalStore } from "react";
import { AuthSession } from "@/core/models/user";
import { authService } from "@/core/services";
import { WEB_SERVER_SESSION_SNAPSHOT } from "@/core/services/web-auth-service";

const subscribe = (listener: () => void) => authService.subscribe(listener);
const getSnapshot = () => authService.getSession();
const getServerSnapshot = () => WEB_SERVER_SESSION_SNAPSHOT;

/** Current authenticated member session synchronized via the website BFF proxy. */
export function useSession(): AuthSession {
  useEffect(() => {
    void authService.hydrateSession?.();
  }, []);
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
