import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { readSession, SESSION_COOKIE } from "@/lib/auth";

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const token = req.cookies.get(SESSION_COOKIE)?.value || null;
    const session = await readSession(token);

    if (!session) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    if (session.user.role !== "OWNER") {
      return NextResponse.json(
        { error: "Forbidden" },
        { status: 403 }
      );
    }

    const { id } = await context.params;

    const user = await prisma.user.update({
      where: { id },
      data: {
        approved: true,
        enabled: true,
        role: "VIEWER",
      },
      select: {
        id: true,
        username: true,
        role: true,
        approved: true,
        enabled: true,
        createdAt: true,
      },
    });

    return NextResponse.json({
      ok: true,
      user,
    });
  } catch (error) {
    console.error("APPROVE USER ERROR:", error);
    return NextResponse.json(
      { error: "Server error" },
      { status: 500 }
    );
  }
}