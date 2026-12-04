import "server-only";

const secure = process.env.NODE_ENV === "production";

export const kakaoOAuthCookie = {
  name: secure ? "__Host-siksha-kakao-oauth" : "siksha-kakao-oauth",
  options: { httpOnly: true, sameSite: "lax" as const, secure, path: "/" },
};

export const noStore = { "Cache-Control": "no-store" };

export function getKakaoOAuthConfig() {
  const clientId = process.env.NEXT_PUBLIC_KAKAO_RESTAPI;
  const redirectUri = process.env.NEXT_PUBLIC_KAKAO_REDIRECTURI;

  if (!clientId || !redirectUri) return null;
  return { clientId, redirectUri };
}
