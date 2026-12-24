/**
 * Process configuration resolved from environment variables.
 *
 * Keep env parsing in one place so listen address, auth mode, and secrets
 * stay consistent across startup, tests, and documentation.
 */

export type AuthMode = "local" | "replit" | "password";

const DEFAULT_HOST = "0.0.0.0";
const DEFAULT_PORT = 5000;
const DEV_JWT_SECRET = "dev-only-insecure-jwt-secret";

export function isProduction(env: NodeJS.ProcessEnv = process.env): boolean {
  return env.NODE_ENV === "production";
}

/** Bind address. Defaults to all interfaces so containers and cloud hosts work. */
export function getListenHost(env: NodeJS.ProcessEnv = process.env): string {
  const host = env.HOST?.trim();
  return host || DEFAULT_HOST;
}

export function getListenPort(env: NodeJS.ProcessEnv = process.env): number {
  const parsed = Number.parseInt(env.PORT || String(DEFAULT_PORT), 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : DEFAULT_PORT;
}

/**
 * Resolve how the server authenticates requests.
 *
 * - `local`: development-only bypass that treats browser traffic as a fixed user.
 *   Refused when `NODE_ENV=production`.
 * - `replit`: Replit OIDC for the web app. Password/JWT routes stay available
 *   so mobile clients can still sign in.
 * - `password`: email/password + JWT only (self-hosted / no Replit).
 *
 * When `AUTH_MODE` is unset, Replit is used if `REPL_ID` is present; otherwise
 * the server falls back to password auth.
 */
export function resolveAuthMode(env: NodeJS.ProcessEnv = process.env): AuthMode {
  const raw = (env.AUTH_MODE || "").trim().toLowerCase();

  if (raw === "local") {
    if (isProduction(env)) {
      throw new Error(
        "AUTH_MODE=local is refused when NODE_ENV=production. " +
          "Local mode logs every request in as a fixed user and must never run in production. " +
          "Unset AUTH_MODE or set AUTH_MODE=replit / AUTH_MODE=password.",
      );
    }
    return "local";
  }

  if (raw === "password") {
    return "password";
  }

  if (raw === "replit" || raw === "") {
    if (env.REPL_ID) {
      return "replit";
    }
    if (raw === "replit") {
      throw new Error("AUTH_MODE=replit requires REPL_ID to be set.");
    }
    return "password";
  }

  throw new Error(
    `Unknown AUTH_MODE="${env.AUTH_MODE}". Use local, replit, or password.`,
  );
}

export function isLocalAuthMode(env: NodeJS.ProcessEnv = process.env): boolean {
  return resolveAuthMode(env) === "local";
}

/** Secret used to sign mobile/API JWTs. Prefers JWT_SECRET, then SESSION_SECRET. */
export function getJwtSecret(env: NodeJS.ProcessEnv = process.env): string {
  const secret = env.JWT_SECRET?.trim() || env.SESSION_SECRET?.trim();
  if (secret) {
    return secret;
  }
  if (isProduction(env)) {
    throw new Error(
      "JWT_SECRET or SESSION_SECRET must be set when NODE_ENV=production.",
    );
  }
  return DEV_JWT_SECRET;
}

export function getSessionSecret(env: NodeJS.ProcessEnv = process.env): string {
  const secret = env.SESSION_SECRET?.trim();
  if (secret) {
    return secret;
  }
  if (isProduction(env)) {
    throw new Error("SESSION_SECRET must be set when NODE_ENV=production.");
  }
  return "dev-only-insecure-session-secret";
}

/** Fail fast on unsafe production configuration before the server listens. */
export function assertSafeAuthConfig(env: NodeJS.ProcessEnv = process.env): void {
  resolveAuthMode(env);
  getJwtSecret(env);
  if (resolveAuthMode(env) !== "local") {
    getSessionSecret(env);
  }
}
