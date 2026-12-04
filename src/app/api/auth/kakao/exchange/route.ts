import APIendpoint from "constants/constants";
import { NextRequest, NextResponse } from "next/server";
import { getKakaoOAuthConfig, kakaoOAuthCookie, noStore } from "../oauth";

function finishLogin(response: NextResponse) {
  response.cookies.set(kakaoOAuthCookie.name, "", { ...kakaoOAuthCookie.options, maxAge: 0 });
  return response;
}

export async function POST(request: NextRequest) {
  const payload: { code?: unknown; state?: unknown } | null = await request
    .json()
    .catch(() => null);
  const code = payload?.code;
  const state = payload?.state;
  const expectedState = request.cookies.get(kakaoOAuthCookie.name)?.value;

  if (
    typeof code !== "string" ||
    !code ||
    typeof state !== "string" ||
    !state ||
    !expectedState ||
    state !== expectedState
  ) {
    return new NextResponse(null, { status: 400, headers: noStore });
  }

  const config = getKakaoOAuthConfig();
  if (!config) {
    return finishLogin(new NextResponse(null, { status: 503, headers: noStore }));
  }

  try {
    const kakaoResponse = await fetch("https://kauth.kakao.com/oauth/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded;charset=utf-8" },
      body: new URLSearchParams({
        grant_type: "authorization_code",
        client_id: config.clientId,
        redirect_uri: config.redirectUri,
        code,
      }),
      cache: "no-store",
      redirect: "error",
      signal: AbortSignal.timeout(10_000),
    });
    if (!kakaoResponse.ok) throw new Error("Kakao token exchange failed");
    const kakaoTokens = await kakaoResponse.json();
    if (typeof kakaoTokens?.access_token !== "string" || !kakaoTokens.access_token) {
      throw new Error("Kakao access token missing");
    }

    const sikshaResponse = await fetch(`${APIendpoint()}/auth/login/kakao`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${kakaoTokens.access_token}`,
        "Content-Type": "application/json",
      },
      body: "{}",
      cache: "no-store",
      redirect: "error",
      signal: AbortSignal.timeout(10_000),
    });
    if (!sikshaResponse.ok) throw new Error("Siksha login failed");
    const session = await sikshaResponse.json();
    if (typeof session?.access_token !== "string" || !session.access_token) {
      throw new Error("Siksha access token missing");
    }

    return finishLogin(
      NextResponse.json({ access_token: session.access_token }, { headers: noStore }),
    );
  } catch {
    return finishLogin(new NextResponse(null, { status: 502, headers: noStore }));
  }
}
