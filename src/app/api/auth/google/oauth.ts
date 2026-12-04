import "server-only";

const secure = process.env.NODE_ENV === "production";

export const googleOAuthCookie = {
  name: secure ? "__Host-siksha-google-oauth" : "siksha-google-oauth",
  options: { httpOnly: true, sameSite: "lax" as const, secure, path: "/" },
};

export const noStore = { "Cache-Control": "no-store" };

export function getGoogleOAuthConfig() {
  const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENTID;
  const redirectUri = process.env.NEXT_PUBLIC_GOOGLE_REDIRECTURI;
  const clientSecret = process.env.GOOGLE_OAUTH_CLIENT_SECRET;

  if (!clientId || !redirectUri || !clientSecret) return null;
  return { clientId, redirectUri, clientSecret };
}
