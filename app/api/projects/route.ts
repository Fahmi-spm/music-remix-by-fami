import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { readSession, SESSION_COOKIE } from "@/lib/auth";

export async function GET(req: NextRequest) {
  try {
    const token = req.cookies.get(SESSION_COOKIE)?.value || null;
    const session = await readSession(token);

    if (!session) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    const projects = await prisma.project.findMany({
      where: { ownerId: session.user.id },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ ok: true, projects });
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: "Gagal mengambil project." },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const token = req.cookies.get(SESSION_COOKIE)?.value || null;
    const session = await readSession(token);

    if (!session) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    const body = await req.json();

    const title = String(body.title || "").trim();
    const sourceAudioUrl = body.sourceAudioUrl
      ? String(body.sourceAudioUrl)
      : null;
    const outputAudioUrl = body.outputAudioUrl
      ? String(body.outputAudioUrl)
      : null;
    const settingsJson = body.settingsJson ?? null;

    if (!title) {
      return NextResponse.json(
        { error: "Title wajib diisi." },
        { status: 400 }
      );
    }

    const project = await prisma.project.create({
      data: {
        ownerId: session.user.id,
        title,
        sourceAudioUrl,
        outputAudioUrl,
        settingsJson,
        status: "draft",
      },
    });

    return NextResponse.json(
      { ok: true, project },
      { status: 201 }
    );
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: "Gagal membuat project." },
      { status: 500 }
    );
  }
}