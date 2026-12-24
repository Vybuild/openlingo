import * as client from "openid-client";
import { Strategy, type VerifyFunction } from "openid-client/passport";

import passport from "passport";
import session from "express-session";
import type { Express, RequestHandler } from "express";
import memoize from "memoizee";
import connectPg from "connect-pg-simple";
import { authStorage } from "./storage";
import {
  assertSafeAuthConfig,
  getSessionSecret,
  isProduction,
  resolveAuthMode,
} from "../../config";
import { attachBearerAuth } from "../../auth/bearer";

const getOidcConfig = memoize(
  async () => {
    return await client.discovery(
      new URL(process.env.ISSUER_URL ?? "https://replit.com/oidc"),
      process.env.REPL_ID!
    );
  },
  { maxAge: 3600 * 1000 }
);

export function getSession() {
  const sessionTtl = 7 * 24 * 60 * 60 * 1000; // 1 week
  const pgStore = connectPg(session);
  const sessionStore = new pgStore({
    conString: process.env.DATABASE_URL,
    createTableIfMissing: false,
    ttl: sessionTtl,
    tableName: "sessions",
  });
  return session({
    secret: getSessionSecret(),
    store: sessionStore,
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      // Secure cookies require HTTPS. Local HTTP development would otherwise
      // drop the session cookie and break login.
      secure: isProduction(),
      maxAge: sessionTtl,
    },
  });
}

function updateUserSession(
  user: any,
  tokens: client.TokenEndpointResponse & client.TokenEndpointResponseHelpers
) {
  user.claims = tokens.claims();
  user.access_token = tokens.access_token;
  user.refresh_token = tokens.refresh_token;
  user.expires_at = user.claims?.exp;
}

async function upsertUser(claims: any) {
  await authStorage.upsertUser({
    id: claims["sub"],
    email: claims["email"],
    firstName: claims["first_name"],
    lastName: claims["last_name"],
    profileImageUrl: claims["profile_image_url"],
  });
}

// Local development mode: bypass Replit OIDC and treat browser traffic as a
// fixed local user. Enabled only with AUTH_MODE=local, and refused in
// production by resolveAuthMode(). Mobile clients can still send a Bearer
// token; attachBearerAuth runs after this middleware and overrides the user.
export const LOCAL_USER_ID = "local-dev-user";
const LOCAL_USER = {
  id: LOCAL_USER_ID,
  email: "dev@openlingo.local",
  firstName: "Local",
  lastName: "Developer",
  profileImageUrl: null,
};

function setupLocalAuth(app: Express) {
  app.use((req, _res, next) => {
    // Leave Bearer-authenticated mobile requests alone so login/register
    // can identify a real account even while the web UI uses local mode.
    if (req.headers.authorization?.toLowerCase().startsWith("bearer ")) {
      req.isAuthenticated = (() => false) as typeof req.isAuthenticated;
      next();
      return;
    }

    (req as any).user = {
      claims: {
        sub: LOCAL_USER.id,
        email: LOCAL_USER.email,
        first_name: LOCAL_USER.firstName,
      },
      // Far-future expiry so the token-refresh path in isAuthenticated
      // never triggers.
      expires_at: Math.floor(Date.now() / 1000) + 10 * 365 * 24 * 3600,
    };
    req.isAuthenticated = (() => true) as typeof req.isAuthenticated;
    next();
  });
  app.get("/api/login", (_req, res) => res.redirect("/learn"));
  app.get("/api/callback", (_req, res) => res.redirect("/learn"));
  app.get("/api/logout", (_req, res) => res.redirect("/"));
}

function setupPasswordOnlyAuth(app: Express) {
  app.set("trust proxy", 1);
  app.use(getSession());
  app.use(passport.initialize());
  app.use(passport.session());
  passport.serializeUser((user: Express.User, cb) => cb(null, user));
  passport.deserializeUser((user: Express.User, cb) => cb(null, user));

  // Web UI still links to /api/login; without Replit OIDC those routes
  // cannot complete a browser session. Point developers at password auth.
  app.get("/api/login", (_req, res) => {
    res.status(501).json({
      message:
        "Browser Replit login is not configured. Set REPL_ID and AUTH_MODE=replit, or use POST /api/v1/auth/login.",
    });
  });
  app.get("/api/logout", (_req, res) => res.redirect("/"));
}

export async function setupAuth(app: Express) {
  assertSafeAuthConfig();
  const authMode = resolveAuthMode();

  if (authMode === "local") {
    await authStorage.upsertUser(LOCAL_USER);
    setupLocalAuth(app);
    app.use(attachBearerAuth);
    return;
  }

  if (authMode === "password") {
    setupPasswordOnlyAuth(app);
    app.use(attachBearerAuth);
    return;
  }

  app.set("trust proxy", 1);
  app.use(getSession());
  app.use(passport.initialize());
  app.use(passport.session());

  const config = await getOidcConfig();

  const verify: VerifyFunction = async (
    tokens: client.TokenEndpointResponse & client.TokenEndpointResponseHelpers,
    verified: passport.AuthenticateCallback
  ) => {
    const user = {};
    updateUserSession(user, tokens);
    await upsertUser(tokens.claims());
    verified(null, user);
  };

  // Keep track of registered strategies
  const registeredStrategies = new Set<string>();

  // Helper function to ensure strategy exists for a domain
  const ensureStrategy = (domain: string) => {
    const strategyName = `replitauth:${domain}`;
    if (!registeredStrategies.has(strategyName)) {
      const strategy = new Strategy(
        {
          name: strategyName,
          config,
          scope: "openid email profile offline_access",
          callbackURL: `https://${domain}/api/callback`,
        },
        verify
      );
      passport.use(strategy);
      registeredStrategies.add(strategyName);
    }
  };

  passport.serializeUser((user: Express.User, cb) => cb(null, user));
  passport.deserializeUser((user: Express.User, cb) => cb(null, user));

  app.get("/api/login", (req, res, next) => {
    ensureStrategy(req.hostname);
    passport.authenticate(`replitauth:${req.hostname}`, {
      prompt: "login consent",
      scope: ["openid", "email", "profile", "offline_access"],
    })(req, res, next);
  });

  app.get("/api/callback", (req, res, next) => {
    ensureStrategy(req.hostname);
    passport.authenticate(`replitauth:${req.hostname}`, {
      successReturnToOrRedirect: "/",
      failureRedirect: "/api/login",
    })(req, res, next);
  });

  app.get("/api/logout", (req, res) => {
    req.logout(() => {
      res.redirect(
        client.buildEndSessionUrl(config, {
          client_id: process.env.REPL_ID!,
          post_logout_redirect_uri: `${req.protocol}://${req.hostname}`,
        }).href
      );
    });
  });

  // Mobile/API clients authenticate with JWTs even when the web app uses Replit.
  app.use(attachBearerAuth);
}

export const isAuthenticated: RequestHandler = async (req, res, next) => {
  const user = req.user as any;

  if (!req.isAuthenticated() || !user?.expires_at) {
    return res.status(401).json({ message: "Unauthorized" });
  }

  const now = Math.floor(Date.now() / 1000);
  if (now <= user.expires_at) {
    return next();
  }

  const refreshToken = user.refresh_token;
  if (!refreshToken) {
    res.status(401).json({ message: "Unauthorized" });
    return;
  }

  try {
    const config = await getOidcConfig();
    const tokenResponse = await client.refreshTokenGrant(config, refreshToken);
    updateUserSession(user, tokenResponse);
    return next();
  } catch (error) {
    res.status(401).json({ message: "Unauthorized" });
    return;
  }
};
