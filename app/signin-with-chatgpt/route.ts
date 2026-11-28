import { safeRelativeReturnPath } from "@/lib/auth-paths";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const destination = safeRelativeReturnPath(url.searchParams.get("return_to"));
  const secure =
    request.headers.get("x-forwarded-proto") === "https" ||
    url.protocol === "https:";
  const cookie = secure
    ? "__sites_local_auth=1; Path=/; HttpOnly; SameSite=None; Secure"
    : "__sites_local_auth=1; Path=/; HttpOnly; SameSite=Lax";

  return new Response(null, {
    status: 302,
    headers: {
      Location: destination,
      "Set-Cookie": cookie,
      "Cache-Control": "private, no-store",
    },
  });
}
