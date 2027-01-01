import { cacheLife } from "next/cache";
import { connection, NextResponse } from "next/server";

const TAILWIND_RUNTIME_URL = "https://cdn.tailwindcss.com/3.4.17";

/**
 * Cache the Tailwind browser runtime so exported projects can ship a local copy
 * without depending on a CDN at runtime. Fetched once and revalidated daily.
 */
async function getTailwindRuntime(): Promise<string | null> {
  "use cache";
  cacheLife("days");
  try {
    const res = await fetch(TAILWIND_RUNTIME_URL, {
      headers: { "User-Agent": "DevInspo-UI-Exporter" },
    });
    if (!res.ok) return null;
    return await res.text();
  } catch {
    return null;
  }
}

export async function GET() {
  await connection();
  const runtime = await getTailwindRuntime();
  if (!runtime) {
    return NextResponse.json({ error: "Runtime Tailwind tidak tersedia." }, { status: 503 });
  }
  return new NextResponse(runtime, {
    headers: {
      "Content-Type": "text/javascript; charset=utf-8",
      "Cache-Control": "public, max-age=86400, immutable",
    },
  });
}
