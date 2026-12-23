import { NextResponse, type NextRequest } from "next/server";
import { serverClient } from "@/lib/supabase-server";

export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get("code");
  let failed = true;
  if (code) {
    const supabase = await serverClient();
    failed = !!(await supabase.auth.exchangeCodeForSession(code)).error;
  }
  return NextResponse.redirect(new URL(failed ? "/admin?error=signin" : "/admin", request.url));
}
