import type { NextFunction, Request, Response } from "express";
import { readBearerToken, verifyToken } from "./tokens";
import type { AuthenticatedRequest } from "./request-user";

/**
 * If the request carries `Authorization: Bearer <access token>`, attach the
 * same `req.user.claims` shape that Replit session auth uses. Invalid tokens
 * fail closed with 401 so a bad credential cannot fall through as anonymous.
 */
export function attachBearerAuth(
  req: Request,
  res: Response,
  next: NextFunction,
): void {
  const token = readBearerToken(req.headers.authorization);
  if (!token) {
    next();
    return;
  }

  try {
    const payload = verifyToken(token, "access");
    const authed = req as AuthenticatedRequest;
    authed.user = {
      claims: {
        sub: payload.sub,
        email: payload.email,
        first_name: payload.firstName,
      },
      expires_at: payload.exp,
    };
    req.isAuthenticated = (() => true) as typeof req.isAuthenticated;
    next();
  } catch {
    res.status(401).json({ message: "Unauthorized" });
  }
}
