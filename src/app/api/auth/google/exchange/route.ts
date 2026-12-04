import APIendpoint from "constants/constants";
import { NextRequest, NextResponse } from "next/server";
import { getGoogleOAuthConfig, googleOAuthCookie, noStore } from "../oauth";

function finishLogin(response: NextResponse) {
  response.cookies.set(googleOAuthCookie.name, "", { ...googleOAuthCookie.options, maxAge: 0 });
  return response;
}

export async function POST(request: NextRequest) {
  const payload: { code?: unknown; state?: unknown } | null = await request
    .json()
    .catch(() => null);
  const code = payload?.code;
  const state = payload?.state;
  const [expectedState, verifier] =
    request.cookies.get(googleOAuthCookie.name)?.value.split(".") ?? [];

  if (
    typeof code !== "string" ||
    !code ||
    typeof state !== "string" ||
    !state ||
    state !== expectedState ||
    !verifier
  ) {
    return new NextResponse(null, { status: 400, headers: noStore });
  }

  const config = getGoogleOAuthConfig();
  if (!config) {
    return finishLogin(new NextResponse(null, { status: 503, headers: noStore }));
  }

  try {
    const googleResponse = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      body: new URLSearchParams({
        code,
        client_id: config.clientId,
        client_secret: config.clientSecret,
        redirect_uri: config.redirectUri,
        grant_type: "authorization_code",
        code_verifier: verifier,
      }),
      cache: "no-store",
      redirect: "error",
      signal: AbortSignal.timeout(10_000),
    });
    if (!googleResponse.ok) throw new Error("Google token exchange failed");
    const googleTokens = await googleResponse.json();
    if (typeof googleTokens?.id_token !== "string" || !googleTokens.id_token) {
      throw new Error("Google ID token missing");
    }

    const sikshaResponse = await fetch(`${APIendpoint()}/auth/login/google`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${googleTokens.id_token}`,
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
