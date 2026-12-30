import { AuthService } from "./auth-service";
import { webAuthService } from "./web-auth-service";

export const authService: AuthService = webAuthService;

export type { AuthActionResult, AuthService, DemoActionResult, EmailDeliverySummary } from "./auth-service";
