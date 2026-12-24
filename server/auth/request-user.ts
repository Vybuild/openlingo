import type { Request } from "express";

export interface AuthenticatedRequest extends Request {
  user?: {
    claims?: {
      sub?: string;
      email?: string | null;
      first_name?: string | null;
    };
    expires_at?: number;
  };
}

/** Read the authenticated user id from session or JWT claims. */
export function getAuthenticatedUserId(
  req: AuthenticatedRequest,
): string | null {
  if (typeof req.isAuthenticated === "function" && !req.isAuthenticated()) {
    return null;
  }
  return req.user?.claims?.sub ?? null;
}

export function getAuthenticatedFirstName(
  req: AuthenticatedRequest,
): string | null {
  return req.user?.claims?.first_name ?? null;
}
