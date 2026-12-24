import { afterEach, describe, expect, it } from "vitest";
import express from "express";
import { createServer, type Server } from "http";
import type { AddressInfo } from "net";
import type { User } from "@shared/models/auth";
import { hashPassword, verifyPassword } from "../auth/password";
import { issueTokens, verifyToken } from "../auth/tokens";
import { attachBearerAuth } from "../auth/bearer";
import { registerPasswordAuthRoutes } from "../auth/password-routes";
import { toPublicUser } from "../auth/public-user";

process.env.JWT_SECRET = "test-jwt-secret-value";

function makeUser(overrides: Partial<User> = {}): User {
  return {
    id: "user-1",
    email: "learner@example.com",
    firstName: "Learner",
    lastName: null,
    profileImageUrl: null,
    passwordHash: null,
    createdAt: new Date(),
    updatedAt: new Date(),
    ...overrides,
  };
}

async function withServer(
  setup: (app: express.Express) => void,
  run: (baseUrl: string) => Promise<void>,
) {
  const app = express();
  app.use(express.json());
  setup(app);
  const server: Server = createServer(app);
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  const { port } = server.address() as AddressInfo;
  try {
    await run(`http://127.0.0.1:${port}`);
  } finally {
    await new Promise<void>((resolve, reject) =>
      server.close((err) => (err ? reject(err) : resolve())),
    );
  }
}

describe("password hashing", () => {
  it("verifies a matching password and rejects a wrong one", async () => {
    const hash = await hashPassword("correct-horse");
    expect(await verifyPassword("correct-horse", hash)).toBe(true);
    expect(await verifyPassword("wrong-password", hash)).toBe(false);
  });
});

describe("JWT helpers", () => {
  it("issues access and refresh tokens the mobile client can store", () => {
    const tokens = issueTokens({
      id: "user-1",
      email: "learner@example.com",
      firstName: "Learner",
    });
    expect(tokens.token).toBe(tokens.accessToken);
    expect(verifyToken(tokens.accessToken, "access").sub).toBe("user-1");
    expect(verifyToken(tokens.refreshToken, "refresh").sub).toBe("user-1");
  });
});

describe("password auth routes", () => {
  const users = new Map<string, User>();

  afterEach(() => {
    users.clear();
  });

  const deps = {
    authStorage: {
      async getUser(id: string) {
        return [...users.values()].find((user) => user.id === id);
      },
      async getUserByEmail(email: string) {
        return [...users.values()].find((user) => user.email === email);
      },
      async createUser(data: {
        email: string;
        firstName: string;
        passwordHash: string;
      }) {
        const user = makeUser({
          id: `user-${users.size + 1}`,
          email: data.email,
          firstName: data.firstName,
          passwordHash: data.passwordHash,
        });
        users.set(user.id, user);
        return user;
      },
    },
    ensureProgress: async () => undefined,
  };

  it("registers, logs in, and returns the current user", async () => {
    await withServer(
      (app) => {
        app.use(attachBearerAuth);
        registerPasswordAuthRoutes(app, deps);
      },
      async (baseUrl) => {
        const registerRes = await fetch(`${baseUrl}/api/v1/auth/register`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            email: "Learner@Example.com",
            password: "password1",
            displayName: "Learner",
          }),
        });
        expect(registerRes.status).toBe(201);
        const registered = await registerRes.json();
        expect(registered.user.email).toBe("learner@example.com");
        expect(registered.user.displayName).toBe("Learner");
        expect(registered.token).toBeTruthy();
        expect(registered.user.passwordHash).toBeUndefined();

        const duplicateRes = await fetch(`${baseUrl}/api/v1/auth/register`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            email: "learner@example.com",
            password: "password1",
          }),
        });
        expect(duplicateRes.status).toBe(409);

        const badLogin = await fetch(`${baseUrl}/api/v1/auth/login`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            email: "learner@example.com",
            password: "nope-nope",
          }),
        });
        expect(badLogin.status).toBe(401);

        const loginRes = await fetch(`${baseUrl}/api/v1/auth/login`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            email: "learner@example.com",
            password: "password1",
          }),
        });
        expect(loginRes.status).toBe(200);
        const loggedIn = await loginRes.json();

        const meRes = await fetch(`${baseUrl}/api/v1/auth/me`, {
          headers: { Authorization: `Bearer ${loggedIn.token}` },
        });
        expect(meRes.status).toBe(200);
        const me = await meRes.json();
        expect(me.user.id).toBe(registered.user.id);

        const refreshRes = await fetch(`${baseUrl}/api/v1/auth/refresh`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ refreshToken: loggedIn.refreshToken }),
        });
        expect(refreshRes.status).toBe(200);
      },
    );
  });

  it("rejects weak passwords and invalid emails", async () => {
    await withServer(
      (app) => registerPasswordAuthRoutes(app, deps),
      async (baseUrl) => {
        const weak = await fetch(`${baseUrl}/api/v1/auth/register`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: "learner@example.com", password: "short" }),
        });
        expect(weak.status).toBe(400);

        const invalidEmail = await fetch(`${baseUrl}/api/v1/auth/register`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: "not-an-email", password: "password1" }),
        });
        expect(invalidEmail.status).toBe(400);
      },
    );
  });
});

describe("public user mapping", () => {
  it("never exposes the password hash", () => {
    const publicUser = toPublicUser(
      makeUser({ passwordHash: "scrypt$salt$hash" }),
    );
    expect(publicUser).not.toHaveProperty("passwordHash");
    expect(publicUser.displayName).toBe("Learner");
  });
});
