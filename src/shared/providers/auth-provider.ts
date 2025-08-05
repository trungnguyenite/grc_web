import { Team } from "@features-organization/types";
import type { AuthProvider } from "@refinedev/core";
import {
  AUTH_REFRESH_TOKEN_NAME,
  AUTH_TOKEN_NAME,
  USER_EMAIL_STORAGE_KEY,
  ROUTES,
} from "@shared-constants";
import {
  ApiPaginatedResponse,
  UserRole,
  type Profile,
  type TokenOptainPair,
  type UserPermission,
} from "@shared-types";
import {
  apiPost,
  authApiGet,
  getEnvVar,
  getUserPermission,
  createDefaultPermissions,
  createSuperuserPermissions,
} from "@shared-utils";

export const authProvider: AuthProvider = {
  login: async ({ email, password }: { email: string; password: string }) => {
    if (email && password) {
      const response = await apiPost<TokenOptainPair>({
        url: "token/",
        data: {
          email,
          password,
        },
      });

      localStorage.setItem(AUTH_TOKEN_NAME, response.data.access);
      localStorage.setItem(AUTH_REFRESH_TOKEN_NAME, response.data.refresh);

      const profile = await authApiGet<Profile>({ url: `v1/profile` });

      // Store user email for password reset functionality
      if (profile.data?.email) {
        localStorage.setItem(USER_EMAIL_STORAGE_KEY, profile.data.email);
      }

      if (profile.data?.is_superuser) {
        return {
          success: true,
          redirectTo: ROUTES.organizers,
        };
      }

      return {
        success: true,
        redirectTo: ROUTES.businessUnits,
      };
    }

    return {
      success: false,
      error: {
        name: "LoginError",
        message: "Invalid username or password",
      },
    };
  },
  logout: async () => {
    localStorage.removeItem(AUTH_TOKEN_NAME);
    localStorage.removeItem(AUTH_REFRESH_TOKEN_NAME);
    localStorage.removeItem(USER_EMAIL_STORAGE_KEY);

    return {
      success: true,
      redirectTo: ROUTES.login,
    };
  },
  check: async () => {
    const token = localStorage.getItem(AUTH_TOKEN_NAME);
    if (token && token !== "undefined") {
      return {
        authenticated: true,
      };
    }

    return {
      authenticated: false,
      redirectTo: ROUTES.login,
    };
  },
  getPermissions: async (): Promise<UserPermission | null> => {
    const token = localStorage.getItem(AUTH_TOKEN_NAME);
    if (!token || token === "undefined") {
      return null;
    }

    const identity = await authApiGet<Profile>({ url: `v1/profile` });
    if (!identity || !identity.data) {
      return {
        role: UserRole.USER,
        permission: createDefaultPermissions(),
      } satisfies UserPermission;
    }

    if (identity.data.is_superuser) {
      return {
        role: UserRole.SUPERUSER,
        permission: createSuperuserPermissions(),
      };
    }

    const teams = await authApiGet<ApiPaginatedResponse<Team>>({
      url: `v1/organizers/${getEnvVar("VITE_ORGANIZER_SLUG")}/teams/`,
    });

    if (!teams || !teams.data || !teams.data.results) {
      return {
        role: UserRole.USER,
        permission: createDefaultPermissions(),
      } satisfies UserPermission;
    }

    return getUserPermission({
      identity: identity.data,
      teams: teams.data.results,
    });
  },
  getIdentity: async (): Promise<Profile | null> => {
    const token = localStorage.getItem(AUTH_TOKEN_NAME);
    if (!token || token === "undefined") {
      return null;
    }

    const response = await authApiGet<Profile>({ url: `v1/profile` });

    // Store user email for password reset functionality
    if (response.data?.email) {
      localStorage.setItem(USER_EMAIL_STORAGE_KEY, response.data.email);
    }

    return response.data;
  },
  onError: async (error) => {
    console.error(error);
    return { error };
  },
};
