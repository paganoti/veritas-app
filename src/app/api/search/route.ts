import { NextRequest, NextResponse } from "next/server";
import { globalSearch } from "@/repositories/research-repository";
import { searchQuerySchema } from "@/schemas/veritas";
import { getVerifiedUser } from "@/lib/supabase/server";

export async function GET(request: NextRequest) {
  if (!await getVerifiedUser()) return NextResponse.json({ error: "Entre na sua conta." }, { status: 401 });
  const { searchParams } = new URL(request.url);
  const parsed = searchQuerySchema.safeParse({
    q: searchParams.get("q") ?? "",
    type: searchParams.get("type") ?? "all",
    page: searchParams.get("page") ?? 1,
    pageSize: searchParams.get("pageSize") ?? 12,
  });

  if (!parsed.success) {
    return NextResponse.json(
      { results: [], total: 0, page: 1, pageSize: 12, totalPages: 1, countsByType: {} },
      { status: 200 }
    );
  }

  const data = globalSearch(parsed.data);
  return NextResponse.json(data, {
    headers: {
      "Cache-Control": "private, no-store",
    },
  });
}
