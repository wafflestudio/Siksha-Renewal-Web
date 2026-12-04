import { randomBytes } from "node:crypto";
import { NextResponse } from "next/server";
import { getKakaoOAuthConfig, kakaoOAuthCookie, noStore } from "../oauth";

export const dynamic = "force-dynamic";

export async function GET() {
  const config = getKakaoOAuthConfig();
  if (!config) {
    return new NextResponse("카카오 로그인을 사용할 수 없어요.", {
      status: 503,
      headers: { ...noStore, "Content-Type": "text/plain; charset=utf-8" },
    });
  }

  const state = randomBytes(32).toString("base64url");
  const url = new URL("https://kauth.kakao.com/oauth/authorize");
  url.search = new URLSearchParams({
    client_id: config.clientId,
    redirect_uri: config.redirectUri,
    response_type: "code",
    state,
  }).toString();

  const response = NextResponse.redirect(url, { headers: noStore });
  response.cookies.set(kakaoOAuthCookie.name, state, {
    ...kakaoOAuthCookie.options,
    maxAge: 600,
  });
  return response;
}
