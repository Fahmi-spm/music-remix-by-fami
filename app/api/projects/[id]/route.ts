import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { readSession, SESSION_COOKIE } from "@/lib/auth";

async function getSessionUser(req: NextRequest) {
  const token = req.cookies.get(SESSION_COOKIE)?.value || null;
  const session = await readSession(token);
  return session?.user || null;
}

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getSessionUser(req);

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await context.params;

    const project = await prisma.project.findFirst({
      where: {
        id,
        ownerId: user.id,
      },
    });

    if (!project) {
      return NextResponse.json(
        { error: "Project tidak ditemukan." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      ok: true,
      project,
    });
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: "Gagal mengambil project." },
      { status: 500 }
    );
  }
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getSessionUser(req);

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await context.params;
    const body = await req.json();

    const title = String(body.title || "").trim();
    const settingsJson = body.settingsJson ?? null;
    const status = String(body.status || "draft").trim();

    const existing = await prisma.project.findFirst({
      where: {
        id,
        ownerId: user.id,
      },
    });

    if (!existing) {
      return NextResponse.json(
        { error: "Project tidak ditemukan." },
        { status: 404 }
      );
    }

    const updated = await prisma.project.update({
      where: { id },
      data: {
        title: title || existing.title,
        status,
        settingsJson,
      },
    });

    return NextResponse.json({
      ok: true,
      project: updated,
      message: "Project berhasil diupdate.",
    });
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: "Gagal update project." },
      { status: 500 }
    );
  }
}