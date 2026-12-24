import type { Express } from "express";
import { authStorage } from "./storage";
import { isAuthenticated } from "./replitAuth";
import { toPublicUser } from "../../auth/public-user";
import { registerPasswordAuthRoutes } from "../../auth/password-routes";

// Register auth-specific routes
export function registerAuthRoutes(app: Express): void {
  registerPasswordAuthRoutes(app);

  // Get current authenticated user (web session or Bearer token)
  app.get("/api/auth/user", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await authStorage.getUser(userId);
      if (!user) {
        return res.status(401).json({ message: "Unauthorized" });
      }
      res.json(toPublicUser(user));
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });
}
