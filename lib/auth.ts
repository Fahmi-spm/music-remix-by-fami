import bcrypt from "bcryptjs";
import crypto from "crypto";
import { prisma } from "@/lib/db";

export const SESSION_COOKIE =
  process.env.SESSION_COOKIE_NAME || "fami_session";

const SESSION_MAX_AGE_DAYS = Number(process.env.SESSION_MAX_AGE_DAYS || "7");
const SESSION_MAX_AGE_MS = SESSION_MAX_AGE_DAYS * 24 * 60 * 60 * 1000;

type AppRole = "OWNER" | "EDITOR" | "VIEWER" | "PENDING";

type PublicUserInput = {
  id: string;
  username: string;
  role: AppRole;
  approved: boolean;
  enabled: boolean;
  createdAt: Date;
};

export async function hashPassword(password: string) {
  return bcrypt.hash(password, 10);
}

export async function verifyPassword(password: string, hash: string) {
  return bcrypt.compare(password, hash);
}

function sha256(value: string) {
  return crypto.createHash("sha256").update(value).digest("hex");
}

export async function createSession(userId: string) {
  const rawToken = crypto.randomBytes(32).toString("hex");
  const tokenHash = sha256(rawToken);

  await prisma.session.create({
    data: {
      tokenHash,
      userId,
      expiresAt: new Date(Date.now() + SESSION_MAX_AGE_MS),
    },
  });

  return {
    rawToken,
    expiresAt: new Date(Date.now() + SESSION_MAX_AGE_MS),
  };
}

export async function readSession(rawToken?: string | null) {
  if (!rawToken) return null;

  const tokenHash = sha256(rawToken);

  const session = await prisma.session.findUnique({
    where: { tokenHash },
    include: { user: true },
  });

  if (!session) return null;

  if (session.expiresAt.getTime() < Date.now()) {
    await prisma.session.deleteMany({
      where: { tokenHash },
    });
    return null;
  }

  if (!session.user.enabled) return null;

  return session;
}

export async function destroySession(rawToken?: string | null) {
  if (!rawToken) return;

  const tokenHash = sha256(rawToken);

  await prisma.session.deleteMany({
    where: { tokenHash },
  });
}

export function publicUser(user: PublicUserInput) {
  return {
    id: user.id,
    username: user.username,
    role: user.role,
    approved: user.approved,
    enabled: user.enabled,
    createdAt: user.createdAt,
  };
}

export function isAdminRole(role: AppRole) {
  return role === "OWNER" || role === "EDITOR";
}