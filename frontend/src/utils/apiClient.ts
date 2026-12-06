import axios, { AxiosError } from "axios";
import i18n from "@/i18n";
import type { ApiResponse, ApiValidationError, User } from "@/types/api";
import {
  getStorageItem,
  removeStorageItem,
  setStorageItem,
} from "./localStorage";

declare module "axios" {
  export interface AxiosRequestConfig {
    /** When true, a 401 does not trigger logout redirect / session-expired toast. */
    skipUnauthorizedHandler?: boolean;
  }
}

/** Legacy client-side token key — cleared on logout/hydrate; never written again. */
const LEGACY_TOKEN_KEY = "hesab_token";
const USER_KEY = "hesab_user";

function resolveApiBaseUrl(): string {
  const fromEnv = import.meta.env.VITE_API_URL?.trim().replace(/\/+$/, "");

  if (fromEnv) {
    return fromEnv;
  }

  if (import.meta.env.PROD) {
    console.error(
      "[hesab] VITE_API_URL is required for production builds (e.g. https://api.example.com/api).",
    );
    return "";
  }

  return "http://localhost:4000/api";
}

export const API_BASE_URL = resolveApiBaseUrl();

export function getStoredUser(): User | null {
  return getStorageItem<User>(USER_KEY);
}

export function setStoredUser(user: User): void {
  setStorageItem(USER_KEY, user);
}

/** Removes any pre-HttpOnly JS copies of the JWT (localStorage). */
export function purgeLegacyClientToken(): void {
  removeStorageItem(LEGACY_TOKEN_KEY);
}

/** Clears cached user profile and any legacy JS-readable token copies. */
export function clearAuthStorage(): void {
  purgeLegacyClientToken();
  removeStorageItem(USER_KEY);
}

let unauthorizedHandler: (() => void) | null = null;

export function registerUnauthorizedHandler(handler: () => void): () => void {
  unauthorizedHandler = handler;
  return () => {
    if (unauthorizedHandler === handler) {
      unauthorizedHandler = null;
    }
  };
}

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

apiClient.interceptors.response.use(
  (response) => response,
  (error: AxiosError<ApiResponse<unknown>>) => {
    const status = error.response?.status;
    const requestUrl = error.config?.url ?? "";
    const isAuthEndpoint =
      requestUrl.includes("/auth/login") ||
      requestUrl.includes("/auth/register");
    const skipUnauthorizedHandler = Boolean(
      error.config?.skipUnauthorizedHandler,
    );

    if (status === 401 && !isAuthEndpoint) {
      clearAuthStorage();
      if (!skipUnauthorizedHandler) {
        if (unauthorizedHandler) {
          unauthorizedHandler();
        } else if (
          typeof window !== "undefined" &&
          window.location.pathname !== "/login"
        ) {
          window.location.assign("/login");
        }
      }
    }

    return Promise.reject(error);
  },
);

export interface ExtractedApiError {
  message: string;
  errors: ApiValidationError[];
  status?: number;
  isNetworkError: boolean;
}

/** Exact backend English messages → i18n keys (en/ar). */
const API_MESSAGE_I18N_KEYS: Record<string, string> = {
  "Invalid email or password": "errors.invalidCredentials",
  "An account with this email already exists": "errors.emailExists",
  "Email is already registered": "errors.emailExists",
  "Authentication required": "errors.unauthorized",
  "Invalid or expired authentication token": "errors.unauthorized",
  "Invalid authentication token payload": "errors.unauthorized",
  "Session is invalid or has been logged out": "session.expired",
  "Session expired due to inactivity": "session.expired",
  "Bill not found": "errors.billNotFound",
  "You do not have permission to access this bill": "errors.forbidden",
  "User not found": "errors.userNotFound",
  "Validation failed": "errors.validationFailed",
  "At least one profile field (name, currency, monthlyBudget) must be provided":
    "errors.validationFailed",
  "At least one bill field must be provided for update":
    "errors.validationFailed",
  "Cannot undo payment: the next cycle bill was modified":
    "errors.unpayConflict",
  "Cannot revert payment because the next generated bill was modified":
    "errors.unpayConflict",
};

const API_FIELD_MESSAGE_I18N_KEYS: Record<string, string> = {
  "Email is already registered": "errors.emailExists",
};

function translateKnownMessage(message: string | undefined): string | null {
  if (!message) return null;
  const key =
    API_MESSAGE_I18N_KEYS[message] ?? API_FIELD_MESSAGE_I18N_KEYS[message];
  if (!key) return null;
  return i18n.t(key as "errors.generic");
}

function messageForHttpStatus(status: number | undefined): string | null {
  switch (status) {
    case 400:
      return i18n.t("errors.validationFailed");
    case 401:
      return i18n.t("errors.unauthorized");
    case 403:
      return i18n.t("errors.forbidden");
    case 404:
      return i18n.t("errors.notFoundResource");
    case 409:
      return i18n.t("errors.conflict");
    case 429:
      return i18n.t("errors.tooManyRequests");
    case 500:
    case 502:
    case 503:
    case 504:
      return i18n.t("errors.server");
    default:
      return null;
  }
}

function localizeValidationErrors(
  errors: ApiValidationError[] | undefined,
): ApiValidationError[] {
  if (!Array.isArray(errors)) return [];
  return errors.map((item) => ({
    field: item.field,
    message:
      translateKnownMessage(item.message) ??
      item.message ??
      i18n.t("errors.validationFailed"),
  }));
}

export function extractApiError(
  error: unknown,
  fallback = i18n.t("errors.generic"),
): ExtractedApiError {
  if (axios.isAxiosError<ApiResponse<unknown>>(error)) {
    const status = error.response?.status;
    const data = error.response?.data;
    const localizedErrors = localizeValidationErrors(data?.errors);
    const isNetworkError = !error.response;

    if (isNetworkError) {
      return {
        message: i18n.t("errors.network"),
        errors: [],
        status,
        isNetworkError: true,
      };
    }

    const fromPayload =
      translateKnownMessage(data?.message) ??
      localizedErrors[0]?.message ??
      null;
    const fromStatus = messageForHttpStatus(status);

    return {
      message: fromPayload || fromStatus || fallback,
      errors: localizedErrors,
      status,
      isNetworkError: false,
    };
  }

  if (error instanceof Error) {
    return {
      message: translateKnownMessage(error.message) || error.message || fallback,
      errors: [],
      isNetworkError: false,
    };
  }

  return { message: fallback, errors: [], isNetworkError: false };
}
