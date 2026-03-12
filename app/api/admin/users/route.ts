import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { readSession, SESSION_COOKIE } from "@/lib/auth";

export async function GET(req: NextRequest) {
  try {
    const token = req.cookies.get(SESSION_COOKIE)?.value || null;
    const session = await readSession(token);

    if (!session || session.user.role !== "OWNER") {
      return NextResponse.json(
        { error: "Forbidden" },
        { status: 403 }
      );
    }

    const users = await prisma.user.findMany({
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        username: true,
        role: true,
        approved: true,
        enabled: true,
        createdAt: true,
      },
    });

    return NextResponse.json({ ok: true, users });
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: "Gagal mengambil daftar user." },
      { status: 500 }
    );
  }
}