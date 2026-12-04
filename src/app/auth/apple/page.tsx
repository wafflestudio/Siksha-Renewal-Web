"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { loginApple } from "utils/api/auth";
import { APPLE_ID_TOKEN_KEY } from "utils/appleLogin";
import useAuth from "hooks/UseAuth";
import useError from "hooks/useError";

export default function Auth() {
  const router = useRouter();
  const { login } = useAuth();
  const { onHttpError } = useError();
  const started = useRef(false);

  useEffect(() => {
    if (started.current) return;
    started.current = true;

    // 로그인 모달이 같은 탭의 sessionStorage에 남긴 id_token만 사용한다.
    // URL 쿼리로 들어온 값은 외부에서 만든 링크일 수 있으므로 무시한다.
    const idToken = sessionStorage.getItem(APPLE_ID_TOKEN_KEY);
    sessionStorage.removeItem(APPLE_ID_TOKEN_KEY);
    window.history.replaceState(null, "", window.location.pathname);

    if (!idToken) {
      router.replace("/");
      return;
    }

    loginApple(idToken)
      .then((accessToken) => {
        login(accessToken);
        router.replace("/");
      })
      .catch(onHttpError);
  }, [login, onHttpError, router]);

  return null;
}
