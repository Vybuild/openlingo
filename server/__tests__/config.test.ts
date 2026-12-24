import { describe, expect, it } from "vitest";
import {
  getJwtSecret,
  getListenHost,
  getListenPort,
  resolveAuthMode,
} from "../config";

describe("server config", () => {
  it("defaults HOST to 0.0.0.0 so containers can accept traffic", () => {
    expect(getListenHost({})).toBe("0.0.0.0");
  });

  it("honors an explicit HOST override", () => {
    expect(getListenHost({ HOST: "127.0.0.1" })).toBe("127.0.0.1");
  });

  it("defaults PORT to 5000", () => {
    expect(getListenPort({})).toBe(5000);
  });

  it("refuses AUTH_MODE=local in production", () => {
    expect(() =>
      resolveAuthMode({ AUTH_MODE: "local", NODE_ENV: "production" }),
    ).toThrow(/refused when NODE_ENV=production/);
  });

  it("allows AUTH_MODE=local outside production", () => {
    expect(resolveAuthMode({ AUTH_MODE: "local", NODE_ENV: "development" })).toBe(
      "local",
    );
  });

  it("uses password auth when Replit is not configured", () => {
    expect(resolveAuthMode({ NODE_ENV: "development" })).toBe("password");
  });

  it("uses Replit auth when REPL_ID is present", () => {
    expect(resolveAuthMode({ REPL_ID: "abc" })).toBe("replit");
  });

  it("requires a JWT secret in production", () => {
    expect(() => getJwtSecret({ NODE_ENV: "production" })).toThrow(
      /JWT_SECRET or SESSION_SECRET/,
    );
  });
});
