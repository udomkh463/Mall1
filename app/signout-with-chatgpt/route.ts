import { safeRelativeReturnPath } from "@/lib/auth-paths";

export const dynamic = "force-dynamic";

function signOutResponse(request: Request, status: number) {
  const url = new URL(request.url);
  const destination = safeRelativeReturnPath(url.searchParams.get("return_to"));
  const secure =
    request.headers.get("x-forwarded-proto") === "https" ||
    url.protocol === "https:";
  const cookie = secure
    ? "__sites_local_auth=; Path=/; Max-Age=0; HttpOnly; SameSite=None; Secure"
    : "__sites_local_auth=; Path=/; Max-Age=0; HttpOnly; SameSite=Lax";

  return new Response(null, {
    status,
    headers: {
      Location: destination,
      "Set-Cookie": cookie,
      "Cache-Control": "private, no-store",
    },
  });
}

export async function GET(request: Request) {
  return signOutResponse(request, 302);
}

export async function POST(request: Request) {
  return signOutResponse(request, 303);
}
