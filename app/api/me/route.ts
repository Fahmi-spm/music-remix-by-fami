import { NextRequest, NextResponse } from "next/server";
import { publicUser, readSession, SESSION_COOKIE } from "@/lib/auth";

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

    return NextResponse.json({
      ok: true,
      user: publicUser(session.user),
    });
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: "Gagal membaca session." },
      { status: 500 }
    );
  }
}