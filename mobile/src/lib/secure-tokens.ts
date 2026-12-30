import * as SecureStore from "expo-secure-store";
import { Platform } from "react-native";

const REFRESH_TOKEN_KEY = "gymmy.mobile.refreshToken";

/**
 * Access tokens live strictly in process memory and are never written to disk.
 * Refresh tokens are stored in OS encrypted storage (`expo-secure-store`) only
 * when `rememberMe` is enabled; otherwise they also stay strictly in memory.
 */
let inMemoryAccessToken: string | null = null;
let inMemoryRefreshToken: string | null = null;

export function getAccessToken(): string | null {
  return inMemoryAccessToken;
}

export function setAccessToken(token: string | null): void {
  inMemoryAccessToken = token && token.trim().length > 0 ? token.trim() : null;
}

export async function getRefreshToken(): Promise<string | null> {
  if (inMemoryRefreshToken) {
    return inMemoryRefreshToken;
  }
  if (Platform.OS === "web") {
    return null;
  }
  try {
    const stored = await SecureStore.getItemAsync(REFRESH_TOKEN_KEY);
    if (stored && stored.trim().length > 0) {
      inMemoryRefreshToken = stored.trim();
      return inMemoryRefreshToken;
    }
  } catch {
    // Hardware/keychain unavailable — treat as signed out cleanly.
  }
  return null;
}

export async function setRefreshToken(token: string | null, persist: boolean): Promise<void> {
  inMemoryRefreshToken = token && token.trim().length > 0 ? token.trim() : null;
  if (Platform.OS === "web") {
    return;
  }
  try {
    if (inMemoryRefreshToken && persist) {
      await SecureStore.setItemAsync(REFRESH_TOKEN_KEY, inMemoryRefreshToken, {
        keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
      });
    } else {
      await SecureStore.deleteItemAsync(REFRESH_TOKEN_KEY);
    }
  } catch {
    // Fall back safely to in-memory storage if keychain write fails.
  }
}

export async function clearStoredTokens(): Promise<void> {
  inMemoryAccessToken = null;
  inMemoryRefreshToken = null;
  if (Platform.OS === "web") {
    return;
  }
  try {
    await SecureStore.deleteItemAsync(REFRESH_TOKEN_KEY);
  } catch {
    // Ignore storage cleanup error.
  }
}
