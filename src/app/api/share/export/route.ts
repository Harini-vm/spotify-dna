/**
 * POST /api/share/export
 * Saves a share card record to DB.
 */

import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { cardType = "full", slideNum } = await req.json().catch(() => ({}));

  const card = await prisma.shareCard.create({
    data: {
      userId: session.user.id,
      cardType,
      slideNum: slideNum ?? null,
    },
  });

  return NextResponse.json({ success: true, id: card.id });
}
