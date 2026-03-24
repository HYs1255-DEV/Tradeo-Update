import { Router } from "express";
import bcrypt from "bcryptjs";
import crypto from "crypto";
import { db, usersTable, sessionsTable, passwordResetTokensTable, emailVerificationTokensTable } from "@workspace/db";
import { eq, and, gt } from "drizzle-orm";
import { sendPasswordResetEmail, sendVerificationEmail } from "../lib/email";

const authRouter = Router();

const SALT_ROUNDS = 12;
const SESSION_MS = 30 * 24 * 60 * 60 * 1000;
const RESET_TOKEN_MS = 60 * 60 * 1000;
const VERIFY_TOKEN_MS = 24 * 60 * 60 * 1000;

function generateToken() {
  return crypto.randomBytes(32).toString("hex");
}

function getAppUrl() {
  if (process.env.APP_URL) return process.env.APP_URL;
  if (process.env.REPLIT_DEPLOYMENT_URL) {
    const url = process.env.REPLIT_DEPLOYMENT_URL;
    return url.startsWith("http") ? url : `https://${url}`;
  }
  if (process.env.REPLIT_DEV_DOMAIN) return `https://${process.env.REPLIT_DEV_DOMAIN}`;
  return "http://localhost:24586";
}

function setSessionCookie(res: import("express").Response, token: string, expiresAt: Date) {
  res.cookie("tradeo_session", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    expires: expiresAt,
    path: "/",
  });
}

async function getUserFromSession(req: import("express").Request) {
  const token = (req as any).cookies?.tradeo_session;
  if (!token) return null;
  const now = new Date();
  const sessions = await db
    .select()
    .from(sessionsTable)
    .where(and(eq(sessionsTable.sessionToken, token), gt(sessionsTable.expiresAt, now)));
  const session = sessions[0];
  if (!session) return null;
  const users = await db.select().from(usersTable).where(eq(usersTable.id, session.userId));
  return users[0] || null;
}

function userPayload(u: typeof usersTable.$inferSelect) {
  return { id: u.id, email: u.email, name: u.displayName, role: u.role };
}

authRouter.post("/register", async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ error: "Name, email, and password are required" });
    }
    if (password.length < 8) {
      return res.status(400).json({ error: "Password must be at least 8 characters" });
    }

    const existing = await db.select().from(usersTable).where(eq(usersTable.email, email.toLowerCase()));
    if (existing.length > 0) {
      return res.status(409).json({ error: "An account with this email already exists" });
    }

    const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
    const inserted = await db.insert(usersTable).values({
      email: email.toLowerCase(),
      displayName: name,
      passwordHash,
      role: "user",
      emailVerified: false,
    }).returning();
    const user = inserted[0];

    const token = generateToken();
    const expiresAt = new Date(Date.now() + VERIFY_TOKEN_MS);
    await db.insert(emailVerificationTokensTable).values({ userId: user.id, token, expiresAt });

    const verifyUrl = `${getAppUrl()}/verify-email?token=${token}`;
    await sendVerificationEmail({ to: user.email, name: user.displayName, verifyUrl });

    return res.json({ success: true, needsVerification: true, email: user.email });
  } catch (err) {
    console.error("Register error:", err);
    return res.status(500).json({ error: "Registration failed. Please try again." });
  }
});

authRouter.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: "Email and password are required" });
    }

    const users = await db.select().from(usersTable).where(eq(usersTable.email, email.toLowerCase()));
    const user = users[0];
    if (!user) {
      return res.status(401).json({ error: "Invalid email or password" });
    }

    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) {
      return res.status(401).json({ error: "Invalid email or password" });
    }

    if (user.status === "closed") {
      return res.status(403).json({
        error: "ACCOUNT_CLOSED",
        closedNote: user.closedNote ?? "",
      });
    }

    if (!user.emailVerified && user.role !== "admin") {
      return res.status(403).json({
        error: "EMAIL_NOT_VERIFIED",
        email: user.email,
      });
    }

    const sessionToken = generateToken();
    const expiresAt = new Date(Date.now() + SESSION_MS);
    await db.insert(sessionsTable).values({ userId: user.id, sessionToken, expiresAt });
    setSessionCookie(res, sessionToken, expiresAt);

    return res.json(userPayload(user));
  } catch (err) {
    console.error("Login error:", err);
    return res.status(500).json({ error: "Login failed. Please try again." });
  }
});

authRouter.post("/verify-email", async (req, res) => {
  try {
    const { token } = req.body;
    if (!token) {
      return res.status(400).json({ error: "Verification token is required" });
    }

    const now = new Date();
    const tokens = await db
      .select()
      .from(emailVerificationTokensTable)
      .where(and(
        eq(emailVerificationTokensTable.token, token),
        gt(emailVerificationTokensTable.expiresAt, now)
      ));
    const verifyToken = tokens[0];

    if (!verifyToken || verifyToken.usedAt) {
      return res.status(400).json({ error: "This verification link is invalid or has expired" });
    }

    const users = await db.select().from(usersTable).where(eq(usersTable.id, verifyToken.userId));
    const user = users[0];

    if (!user || user.status === "closed") {
      return res.status(403).json({ error: "This account has been closed by administration." });
    }

    await db.update(usersTable)
      .set({ emailVerified: true, updatedAt: new Date() })
      .where(eq(usersTable.id, verifyToken.userId));

    await db.update(emailVerificationTokensTable)
      .set({ usedAt: new Date() })
      .where(eq(emailVerificationTokensTable.userId, verifyToken.userId));

    const sessionToken = generateToken();
    const expiresAt = new Date(Date.now() + SESSION_MS);
    await db.insert(sessionsTable).values({ userId: user.id, sessionToken, expiresAt });
    setSessionCookie(res, sessionToken, expiresAt);

    return res.json({ success: true, user: userPayload(user) });
  } catch (err) {
    console.error("Verify email error:", err);
    return res.status(500).json({ error: "Email verification failed. Please try again." });
  }
});

authRouter.post("/resend-verification", async (req, res) => {
  const genericResponse = { success: true, message: "If an account with that email exists, a verification link has been sent." };
  try {
    const { email } = req.body;
    if (!email) return res.json(genericResponse);

    const users = await db.select().from(usersTable).where(eq(usersTable.email, email.toLowerCase()));
    const user = users[0];
    if (!user || user.emailVerified) return res.json(genericResponse);

    const token = generateToken();
    const expiresAt = new Date(Date.now() + VERIFY_TOKEN_MS);
    await db.insert(emailVerificationTokensTable).values({ userId: user.id, token, expiresAt });

    const verifyUrl = `${getAppUrl()}/verify-email?token=${token}`;
    await sendVerificationEmail({ to: user.email, name: user.displayName, verifyUrl });

    return res.json(genericResponse);
  } catch (err) {
    console.error("Resend verification error:", err);
    return res.json(genericResponse);
  }
});

authRouter.post("/logout", async (req, res) => {
  try {
    const token = (req as any).cookies?.tradeo_session;
    if (token) {
      await db.delete(sessionsTable).where(eq(sessionsTable.sessionToken, token));
    }
    res.clearCookie("tradeo_session", { path: "/" });
    return res.json({ success: true });
  } catch (err) {
    console.error("Logout error:", err);
    return res.status(500).json({ error: "Logout failed" });
  }
});

authRouter.get("/me", async (req, res) => {
  try {
    const user = await getUserFromSession(req);
    if (!user) return res.status(401).json({ error: "Not authenticated" });
    return res.json(userPayload(user));
  } catch (err) {
    console.error("Me error:", err);
    return res.status(500).json({ error: "Failed to get session" });
  }
});

authRouter.post("/forgot-password", async (req, res) => {
  const genericResponse = { success: true, message: "If an account with that email exists, a reset link has been sent." };
  try {
    const { email } = req.body;
    if (!email) return res.json(genericResponse);

    const users = await db.select().from(usersTable).where(eq(usersTable.email, email.toLowerCase()));
    const user = users[0];
    if (!user) return res.json(genericResponse);

    const token = generateToken();
    const expiresAt = new Date(Date.now() + RESET_TOKEN_MS);
    await db.insert(passwordResetTokensTable).values({ userId: user.id, token, expiresAt });

    const resetUrl = `${getAppUrl()}/reset-password?token=${token}`;
    await sendPasswordResetEmail({ to: user.email, name: user.displayName, resetUrl });
    return res.json(genericResponse);
  } catch (err) {
    console.error("Forgot password error:", err);
    return res.json(genericResponse);
  }
});

authRouter.post("/reset-password", async (req, res) => {
  try {
    const { token, password } = req.body;
    if (!token || !password) {
      return res.status(400).json({ error: "Token and new password are required" });
    }
    if (password.length < 8) {
      return res.status(400).json({ error: "Password must be at least 8 characters" });
    }

    const now = new Date();
    const tokens = await db
      .select()
      .from(passwordResetTokensTable)
      .where(and(eq(passwordResetTokensTable.token, token), gt(passwordResetTokensTable.expiresAt, now)));
    const resetToken = tokens[0];

    if (!resetToken || resetToken.usedAt) {
      return res.status(400).json({ error: "This reset link is invalid or has expired" });
    }

    const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
    await db.update(usersTable)
      .set({ passwordHash, updatedAt: new Date() })
      .where(eq(usersTable.id, resetToken.userId));

    await db.update(passwordResetTokensTable)
      .set({ usedAt: new Date() })
      .where(eq(passwordResetTokensTable.id, resetToken.id));

    await db.delete(sessionsTable).where(eq(sessionsTable.userId, resetToken.userId));

    return res.json({ success: true });
  } catch (err) {
    console.error("Reset password error:", err);
    return res.status(500).json({ error: "Password reset failed. Please try again." });
  }
});

authRouter.post("/change-password", async (req, res) => {
  try {
    const user = await getUserFromSession(req);
    if (!user) return res.status(401).json({ error: "Not authenticated" });

    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword) {
      return res.status(400).json({ error: "Current and new passwords are required" });
    }
    if (newPassword.length < 8) {
      return res.status(400).json({ error: "New password must be at least 8 characters" });
    }

    const valid = await bcrypt.compare(currentPassword, user.passwordHash);
    if (!valid) {
      return res.status(401).json({ error: "Current password is incorrect" });
    }

    const passwordHash = await bcrypt.hash(newPassword, SALT_ROUNDS);
    await db.update(usersTable)
      .set({ passwordHash, updatedAt: new Date() })
      .where(eq(usersTable.id, user.id));

    return res.json({ success: true });
  } catch (err) {
    console.error("Change password error:", err);
    return res.status(500).json({ error: "Failed to update password" });
  }
});

authRouter.post("/verify-password", async (req, res) => {
  try {
    const user = await getUserFromSession(req);
    if (!user) return res.status(401).json({ error: "Not authenticated" });

    const { password } = req.body;
    if (!password) return res.status(400).json({ error: "Password is required" });

    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) return res.status(401).json({ error: "Incorrect password" });

    return res.json({ success: true });
  } catch (err) {
    console.error("Verify password error:", err);
    return res.status(500).json({ error: "Verification failed" });
  }
});

export default authRouter;
