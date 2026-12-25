import { connection, NextResponse } from "next/server";
import { getServerAiConfig } from "@/lib/ai";

export async function GET() {
  // Always resolve at request time so runtime env changes are respected.
  await connection();
  const cfg = getServerAiConfig();
  return NextResponse.json(
    {
      engine: cfg ? "ai" : "local",
      provider: cfg?.label ?? null,
      model: cfg?.model ?? null,
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}
