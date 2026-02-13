import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

const BASE_URL = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";

function isLikelyBot(req: NextRequest): boolean {
  const referer = req.headers.get("referer") ?? "";
  const userAgent = req.headers.get("user-agent") ?? "";
  return !referer.trim() && !userAgent.trim();
}

function buildRedirectUrl(outboundUrl: string): string {
  const mode = (process.env.MONETIZATION_MODE ?? "off").toLowerCase();
  if (mode !== "on") return outboundUrl;
  try {
    const u = new URL(outboundUrl);
    u.searchParams.set("utm_source", "pricepilot");
    u.searchParams.set("utm_medium", "aff");
    return u.toString();
  } catch {
    return outboundUrl;
  }
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ offerId: string }> }
) {
  try {
    const { offerId } = await params;
    if (!offerId) {
      return NextResponse.redirect(new URL("/", BASE_URL), 302);
    }

    if (isLikelyBot(request)) {
      const offer = await prisma.offer.findUnique({
        where: { id: offerId },
        select: { outboundUrl: true },
      });
      const url = offer?.outboundUrl ?? BASE_URL;
      return NextResponse.redirect(buildRedirectUrl(url), 302);
    }

    const offer = await prisma.offer.findUnique({
      where: { id: offerId },
    });

    if (!offer) {
      return NextResponse.redirect(new URL("/", BASE_URL), 302);
    }

    await prisma.click.create({
      data: { offerId: offer.id },
    });

    const redirectUrl = buildRedirectUrl(offer.outboundUrl);
    return NextResponse.redirect(redirectUrl, 302);
  } catch (e) {
    console.error("Redirect tracking error:", e);
    return NextResponse.redirect(new URL("/", BASE_URL), 302);
  }
}
