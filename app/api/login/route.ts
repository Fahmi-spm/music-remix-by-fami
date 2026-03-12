import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import {
  createSession,
  publicUser,
  SESSION_COOKIE,
  verifyPassword,
} from "@/lib/auth";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const username = String(body.username || "").trim().toLowerCase();
    const password = String(body.password || "").trim();

    if (!username || !password) {
      return NextResponse.json(
        { error: "Username dan password wajib diisi." },
        { status: 400 }
      );
    }

    const user = await prisma.user.findUnique({
      where: { username },
    });

    if (!user) {
      return NextResponse.json(
        { error: "Username atau password salah." },
        { status: 401 }
      );
    }

    const valid = await verifyPassword(password, user.passwordHash);

    if (!valid) {
      return NextResponse.json(
        { error: "Username atau password salah." },
        { status: 401 }
      );
    }

    if (!user.enabled) {
      return NextResponse.json(
        { error: "Akun sedang dinonaktifkan." },
        { status: 403 }
      );
    }

    if (!user.approved && user.role !== "OWNER") {
      return NextResponse.json(
        { error: "Akun belum disetujui admin." },
        { status: 403 }
      );
    }

    const session = await createSession(user.id);

    const response = NextResponse.json({
      ok: true,
      user: publicUser(user),
    });

    response.cookies.set(SESSION_COOKIE, session.rawToken, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      expires: session.expiresAt,
    });

    return response;
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: "Gagal login." },
      { status: 500 }
    );
  }
}