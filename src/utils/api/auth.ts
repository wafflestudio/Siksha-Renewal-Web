import axios from "axios";
import APIendpoint from "constants/constants";
import { User, RawUser } from "types";

export const loginKakao = async (code: string, state: string): Promise<string> => {
  const { data } = await axios.post<{ access_token: string }>("/api/auth/kakao/exchange", {
    code,
    state,
  });
  return data.access_token;
};

export const loginGoogle = async (code: string, state: string): Promise<string> => {
  const { data } = await axios.post<{ access_token: string }>("/api/auth/google/exchange", {
    code,
    state,
  });
  return data.access_token;
};

export const loginApple = async (id_token: string): Promise<string> => {
  return axios
    .post(
      `${APIendpoint()}/auth/login/apple`,
      {},
      {
        headers: { Authorization: `Bearer ${id_token}` },
      },
    )
    .then((res) => {
      const {
        data: { access_token: accessToken },
      } = res;
      return accessToken;
    })
    .catch((e) => {
      throw e;
    });
};

export const loginRefresh = async (accessToken: string): Promise<string> => {
  return axios
    .post(
      `${APIendpoint()}/auth/refresh`,
      {},
      { headers: { Authorization: `Bearer ${accessToken}` } },
    )
    .then((res) => {
      const {
        data: { access_token: newAccessToken },
      } = res;
      return newAccessToken;
    })
    .catch((e) => {
      throw e;
    });
};

export const getMyData = async (accessToken: string): Promise<User> => {
  return axios
    .get(`${APIendpoint()}/auth/me`, {
      headers: { Authorization: `Bearer ${accessToken}` },
    })
    .then((res: { data: RawUser }) => {
      const {
        data: { id, nickname, profile_url },
      } = res;
      return { id, nickname, image: profile_url };
    })
    .catch((e) => {
      throw e;
    });
};

export const updateProfile = async (formData: FormData, accessToken: string): Promise<User> => {
  if (!formData.get("nickname")) {
    throw new Error("nickname is required");
  }
  return axios
    .patch(`${APIendpoint()}/auth/me/profile`, formData, {
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "multipart/form-data",
      },
    })
    .then((res: { data: RawUser }) => {
      const {
        data: { id, nickname, profile_url },
      } = res;
      return { id, nickname, image: profile_url };
    })
    .catch((e) => {
      throw e;
    });
};

export const updateProfileWithImage = async (
  formData: FormData,
  accessToken: string,
): Promise<User> => {
  if (!formData.get("change_to_default_image") && !formData.get("image")) {
    throw new Error("image is required");
  }

  return axios
    .patch(`${APIendpoint()}/auth/me/profile`, formData, {
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "multipart/form-data",
      },
    })
    .then((res: { data: RawUser }) => {
      const {
        data: { id, nickname, profile_url },
      } = res;
      return { id, nickname, image: profile_url };
    })
    .catch((e) => {
      throw e;
    });
};

export const deleteAccount = async (accessToken: string): Promise<void> => {
  const config = { headers: { Authorization: `Bearer ${accessToken}` } };
  return axios
    .delete(`${APIendpoint()}/auth/`, {
      headers: { Authorization: `Bearer ${accessToken}` },
    })
    .then(() => {})
    .catch((e) => {
      const status = e?.response?.status;
      if (status !== 404) throw e;
      // Legacy endpoint allowed trailing slash
      return axios.delete(`${APIendpoint()}/auth/`, config).then(() => {});
    });
};

export const validateNickname = async (nickname: string): Promise<boolean> => {
  return axios
    .get(`${APIendpoint()}/auth/nicknames/validate`, {
      params: { nickname },
    })
    .then(({ status }) => (status === 200 ? true : false))
    .catch((e) => {
      console.error(e);
      return false;
    });
};
