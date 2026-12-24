import { AuthService } from "./auth-service";
import { demoAuthService } from "./demo-auth-service";

/**
 * Single place where service implementations are chosen.
 * Swap the demo implementation for a real API client in Phase 2.
 */
export const authService: AuthService = demoAuthService;

export type { AuthService, DemoActionResult } from "./auth-service";
