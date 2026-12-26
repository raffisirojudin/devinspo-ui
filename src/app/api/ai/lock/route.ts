import { NextResponse, type NextRequest } from "next/server";
import { AI_SESSION_COOKIE, isHttpsRequest } from "@/lib/ai-security";

export async function POST(request: NextRequest): Promise<NextResponse> {
  const response = NextResponse.json({ ok: true }, { headers: { "Cache-Control": "no-store" } });
  response.cookies.set(AI_SESSION_COOKIE, "", {
    httpOnly: true,
    secure: isHttpsRequest(request),
    sameSite: "strict",
    path: "/",
    maxAge: 0,
  });
  return response;
}
