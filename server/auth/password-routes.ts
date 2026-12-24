import type { Express, Request, Response } from "express";
import { z } from "zod";
import { API_BASE } from "@shared/routes";
import type { User } from "@shared/models/auth";
import { authStorage, type IAuthStorage } from "../replit_integrations/auth/storage";
import { storage } from "../storage";
import {
  hashPassword,
  isPasswordLengthValid,
  MAX_PASSWORD_LENGTH,
  MIN_PASSWORD_LENGTH,
  verifyPassword,
} from "./password";
import { toPublicUser } from "./public-user";
import { getAuthenticatedUserId, type AuthenticatedRequest } from "./request-user";
import { issueTokens, verifyToken } from "./tokens";

const emailSchema = z
  .string()
  .trim()
  .email()
  .transform((value) => value.toLowerCase());

const registerSchema = z.object({
  email: emailSchema,
  password: z.string().min(MIN_PASSWORD_LENGTH).max(MAX_PASSWORD_LENGTH),
  displayName: z.string().trim().min(2).max(80).optional(),
});

const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1).max(MAX_PASSWORD_LENGTH),
});

const refreshSchema = z.object({
  refreshToken: z.string().min(1),
});

export interface PasswordAuthDeps {
  authStorage: Pick<IAuthStorage, "getUser" | "getUserByEmail" | "createUser">;
  ensureProgress: (user: User) => Promise<void>;
}

const defaultDeps: PasswordAuthDeps = {
  authStorage,
  ensureProgress: async (user) => {
    const existing = await storage.getUserProgress(user.id);
    if (existing) {
      return;
    }
    await storage.upsertUserProgress({
      userId: user.id,
      userName: user.firstName || user.email || "User",
      userImageSrc: user.profileImageUrl || "/mascot.svg",
      activeCourseId: 1,
      hearts: 5,
      maxHearts: 5,
      points: 0,
      currentStreak: 0,
      longestStreak: 0,
      dailyGoalXp: 20,
      dailyXpEarned: 0,
    });
  },
};

function sendAuthSuccess(res: Response, user: User, status = 200) {
  const tokens = issueTokens({
    id: user.id,
    email: user.email,
    firstName: user.firstName,
  });
  return res.status(status).json({
    user: toPublicUser(user),
    ...tokens,
    message: status === 201 ? "Account created" : "Logged in",
  });
}

function validationError(res: Response, error: z.ZodError) {
  const first = error.issues[0];
  return res.status(400).json({
    message: first?.message || "Invalid request",
    field: first?.path.join(".") || undefined,
  });
}

/** Email/password JWT routes used by the React Native (and future Flutter) clients. */
export function registerPasswordAuthRoutes(
  app: Express,
  deps: PasswordAuthDeps = defaultDeps,
): void {
  app.post(`${API_BASE}/auth/register`, async (req: Request, res: Response) => {
    const parsed = registerSchema.safeParse(req.body);
    if (!parsed.success) {
      return validationError(res, parsed.error);
    }

    const { email, password, displayName } = parsed.data;
    if (!isPasswordLengthValid(password)) {
      return res.status(400).json({
        message: `Password must be ${MIN_PASSWORD_LENGTH}-${MAX_PASSWORD_LENGTH} characters`,
        field: "password",
      });
    }

    try {
      const existing = await deps.authStorage.getUserByEmail(email);
      if (existing) {
        return res.status(409).json({ message: "An account with this email already exists" });
      }

      const user = await deps.authStorage.createUser({
        email,
        firstName: displayName || email.split("@")[0],
        passwordHash: await hashPassword(password),
      });
      await deps.ensureProgress(user);
      return sendAuthSuccess(res, user, 201);
    } catch (error) {
      console.error("Registration failed:", error);
      return res.status(500).json({ message: "Failed to create account" });
    }
  });

  app.post(`${API_BASE}/auth/login`, async (req: Request, res: Response) => {
    const parsed = loginSchema.safeParse(req.body);
    if (!parsed.success) {
      return validationError(res, parsed.error);
    }

    try {
      const user = await deps.authStorage.getUserByEmail(parsed.data.email);
      const valid = await verifyPassword(parsed.data.password, user?.passwordHash);
      if (!user || !valid) {
        return res.status(401).json({ message: "Invalid email or password" });
      }
      await deps.ensureProgress(user);
      return sendAuthSuccess(res, user);
    } catch (error) {
      console.error("Login failed:", error);
      return res.status(500).json({ message: "Failed to log in" });
    }
  });

  app.post(`${API_BASE}/auth/refresh`, async (req: Request, res: Response) => {
    const parsed = refreshSchema.safeParse(req.body);
    if (!parsed.success) {
      return validationError(res, parsed.error);
    }

    try {
      const payload = verifyToken(parsed.data.refreshToken, "refresh");
      const user = await deps.authStorage.getUser(payload.sub);
      if (!user) {
        return res.status(401).json({ message: "Unauthorized" });
      }
      return sendAuthSuccess(res, user);
    } catch {
      return res.status(401).json({ message: "Unauthorized" });
    }
  });

  app.post(`${API_BASE}/auth/logout`, (_req: Request, res: Response) => {
    // JWTs are stateless; the client discards stored tokens.
    return res.json({ message: "Logged out" });
  });

  app.get(`${API_BASE}/auth/me`, async (req: Request, res: Response) => {
    const userId = getAuthenticatedUserId(req as AuthenticatedRequest);
    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    try {
      const user = await deps.authStorage.getUser(userId);
      if (!user) {
        return res.status(401).json({ message: "Unauthorized" });
      }
      return res.json({ user: toPublicUser(user) });
    } catch (error) {
      console.error("Failed to fetch current user:", error);
      return res.status(500).json({ message: "Failed to fetch user" });
    }
  });
}
