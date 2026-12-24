import jwt, { type JwtPayload } from "jsonwebtoken";
import { getJwtSecret } from "../config";

export const ACCESS_TOKEN_TTL_SECONDS = 7 * 24 * 60 * 60; // 7 days
export const REFRESH_TOKEN_TTL_SECONDS = 30 * 24 * 60 * 60; // 30 days

export type TokenKind = "access" | "refresh";

export interface AuthTokenClaims {
  sub: string;
  email: string | null;
  firstName: string | null;
  typ: TokenKind;
}

export interface AuthTokenPayload extends AuthTokenClaims {
  exp: number;
}

export interface IssuedTokens {
  token: string;
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
}

function signToken(
  payload: AuthTokenClaims,
  expiresIn: number,
  secret = getJwtSecret(),
): string {
  return jwt.sign(payload, secret, { expiresIn, algorithm: "HS256" });
}

export function issueTokens(user: {
  id: string;
  email: string | null;
  firstName: string | null;
}): IssuedTokens {
  const base = {
    sub: user.id,
    email: user.email,
    firstName: user.firstName,
  };

  const accessToken = signToken(
    { ...base, typ: "access" },
    ACCESS_TOKEN_TTL_SECONDS,
  );
  const refreshToken = signToken(
    { ...base, typ: "refresh" },
    REFRESH_TOKEN_TTL_SECONDS,
  );

  return {
    // `token` is kept for the React Native client, which reads that field.
    token: accessToken,
    accessToken,
    refreshToken,
    expiresIn: ACCESS_TOKEN_TTL_SECONDS,
  };
}

export function verifyToken(
  token: string,
  expectedKind: TokenKind,
  secret = getJwtSecret(),
): AuthTokenPayload {
  const decoded = jwt.verify(token, secret, { algorithms: ["HS256"] });
  if (!decoded || typeof decoded === "string") {
    throw new Error("Invalid token");
  }

  const payload = decoded as JwtPayload & Partial<AuthTokenPayload>;
  if (!payload.sub || payload.typ !== expectedKind || !payload.exp) {
    throw new Error("Invalid token");
  }

  return {
    sub: payload.sub,
    email: payload.email ?? null,
    firstName: payload.firstName ?? null,
    typ: expectedKind,
    exp: payload.exp,
  };
}

export function readBearerToken(
  authorizationHeader: string | undefined,
): string | null {
  if (!authorizationHeader) {
    return null;
  }
  const [scheme, token] = authorizationHeader.split(" ");
  if (!scheme || scheme.toLowerCase() !== "bearer" || !token) {
    return null;
  }
  return token;
}
