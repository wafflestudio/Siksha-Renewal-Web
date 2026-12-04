"use client";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { loginGoogle } from "utils/api/auth";
import useAuth from "hooks/UseAuth";

export default function Auth() {
  const { login } = useAuth();
  const router = useRouter();
  const started = useRef(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (started.current) return;
    started.current = true;

    const params = new URLSearchParams(window.location.search);
    const code = params.get("code");
    const state = params.get("state");
    window.history.replaceState(null, "", window.location.pathname);

    if (!code) {
      router.replace("/");
      return;
    }
    if (!state) {
      setFailed(true);
      return;
    }

    loginGoogle(code, state)
      .then((accessToken) => {
        login(accessToken);
        router.replace("/");
      })
      .catch(() => setFailed(true));
  }, [login, router]);

  if (!failed) return null;

  return (
    <div role="alert">
      <p>Google 로그인에 실패했어요.</p>
      <a href="/api/auth/google/start">다시 시도</a>
    </div>
  );
}
