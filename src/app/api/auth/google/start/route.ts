import { createHash, randomBytes } from "node:crypto";
import { NextResponse } from "next/server";
import { getGoogleOAuthConfig, googleOAuthCookie, noStore } from "../oauth";

export const dynamic = "force-dynamic";

export async function GET() {
  const config = getGoogleOAuthConfig();
  if (!config) {
    return new NextResponse("Google 로그인을 사용할 수 없어요.", {
      status: 503,
      headers: { ...noStore, "Content-Type": "text/plain; charset=utf-8" },
    });
  }

  const state = randomBytes(32).toString("base64url");
  const verifier = randomBytes(32).toString("base64url");
  const challenge = createHash("sha256").update(verifier).digest("base64url");
  const url = new URL("https://accounts.google.com/o/oauth2/v2/auth");
  url.search = new URLSearchParams({
    client_id: config.clientId,
    redirect_uri: config.redirectUri,
    response_type: "code",
    scope: "openid email",
    state,
    code_challenge: challenge,
    code_challenge_method: "S256",
  }).toString();

  const response = NextResponse.redirect(url, { headers: noStore });
  response.cookies.set(googleOAuthCookie.name, `${state}.${verifier}`, {
    ...googleOAuthCookie.options,
    maxAge: 600,
  });
  return response;
}
