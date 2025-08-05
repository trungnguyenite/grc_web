import { axiosInstance } from "@refinedev/simple-rest";
import { AUTH_REFRESH_TOKEN_NAME, AUTH_TOKEN_NAME } from "@shared-constants";
import { TokenOptainPair } from "@shared-types";
import { ROUTES } from "@shared-constants";

const API_URL = import.meta.env["VITE_API_URL"];

axiosInstance.defaults.baseURL = API_URL;

type Method = "get" | "post" | "put" | "delete" | "patch";
type RequestInput<M extends Method> = {
  url: string;
  params?: Record<string, unknown>;
  headers?: Record<string, string>;
  data?: M extends "post" | "put" | "patch"
    ? Record<string, unknown>
    : undefined;
  signal?: AbortSignal;
};
export const apiGet = <T>(input: Omit<RequestInput<"get">, "data">) => {
  return axiosInstance.get<T>(input.url, {
    headers: input.headers,
    params: input.params,
    signal: input.signal,
  });
};

export const apiPost = <T>(input: Omit<RequestInput<"post">, "params">) => {
  return axiosInstance.post<T>(input.url, input.data, {
    headers: input.headers,
    signal: input.signal,
  });
};

export const apiPut = <T>(input: Omit<RequestInput<"put">, "params">) => {
  return axiosInstance.put<T>(input.url, input.data, {
    headers: input.headers,
    signal: input.signal,
  });
};

export const apiDelete = <T>(
  input: Omit<RequestInput<"delete">, "data" | "params">
) => {
  return axiosInstance.delete<T>(input.url, {
    headers: input.headers,
    signal: input.signal,
  });
};

const callRefreshToken = async () => {
  try {
    const refreshToken = localStorage.getItem(AUTH_REFRESH_TOKEN_NAME);
    const response = await apiPost<Omit<TokenOptainPair, "refresh">>({
      url: "/token/refresh",
      data: {
        refresh: refreshToken,
      },
    });
    localStorage.setItem(AUTH_TOKEN_NAME, response.data.access);
    return response;
  } catch (error) {
    location.replace(ROUTES.login);
    throw error;
  }
};

export const authApiGet = async <T>(input: RequestInput<"get">) => {
  try {
    const response = await apiGet<T>({
      url: input.url,
      params: input.params,
      headers: {
        ...input.headers,
        Authorization: `Bearer ${localStorage.getItem(AUTH_TOKEN_NAME)}`,
      },
      signal: input.signal,
    });
    return response;
  } catch (error) {
    if ((error as { status: number }).status === 401) {
      const refreshResponse = await callRefreshToken();

      return apiGet<T>({
        url: input.url,
        params: input.params,
        headers: {
          ...input.headers,
          Authorization: `Bearer ${refreshResponse.data.access}`,
        },
        signal: input.signal,
      });
    }

    throw error;
  }
};

export const authApiPost = async <T>(input: RequestInput<"post">) => {
  try {
    const response = await apiPost<T>({
      url: input.url,
      data: input.data,
      headers: {
        ...input.headers,
        Authorization: `Bearer ${localStorage.getItem(AUTH_TOKEN_NAME)}`,
      },
      signal: input.signal,
    });
    return response;
  } catch (error) {
    if ((error as { status: number }).status === 401) {
      const refreshResponse = await callRefreshToken();

      return apiPost<T>({
        url: input.url,
        data: input.data,
        headers: {
          ...input.headers,
          Authorization: `Bearer ${refreshResponse.data.access}`,
        },
        signal: input.signal,
      });
    }

    throw error;
  }
};

export const authApiPut = async <T>(input: RequestInput<"put">) => {
  try {
    const response = await apiPut<T>({
      url: input.url,
      data: input.data,
      headers: {
        ...input.headers,
        Authorization: `Bearer ${localStorage.getItem(AUTH_TOKEN_NAME)}`,
      },
      signal: input.signal,
    });
    return response;
  } catch (error) {
    if ((error as { status: number }).status === 401) {
      const refreshResponse = await callRefreshToken();

      return apiPut<T>({
        url: input.url,
        data: input.data,
        headers: {
          ...input.headers,
          Authorization: `Bearer ${refreshResponse.data.access}`,
        },
        signal: input.signal,
      });
    }

    throw error;
  }
};

export const authApiDelete = async <T>(
  input: Omit<RequestInput<"delete">, "data" | "params">
) => {
  try {
    const response = await apiDelete<T>({
      url: input.url,
      headers: {
        ...input.headers,
        Authorization: `Bearer ${localStorage.getItem(AUTH_TOKEN_NAME)}`,
      },
      signal: input.signal,
    });
    return response;
  } catch (error) {
    if ((error as { status: number }).status === 401) {
      const refreshResponse = await callRefreshToken();

      return apiDelete<T>({
        url: input.url,
        headers: {
          ...input.headers,
          Authorization: `Bearer ${refreshResponse.data.access}`,
        },
        signal: input.signal,
      });
    }

    throw error;
  }
};
