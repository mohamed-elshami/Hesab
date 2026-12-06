import type { ApiResponse, AuthPayload, User } from "@/types/api";
import { apiClient } from "@/utils/apiClient";
import type { LoginPayload, RegisterPayload } from "../types/auth.types";

export async function loginRequest(payload: LoginPayload): Promise<AuthPayload> {
  const response = await apiClient.post<ApiResponse<AuthPayload>>(
    "/auth/login",
    payload,
  );
  return response.data.data;
}

export async function registerRequest(
  payload: RegisterPayload,
): Promise<AuthPayload> {
  const response = await apiClient.post<ApiResponse<AuthPayload>>(
    "/auth/register",
    payload,
  );
  return response.data.data;
}

export async function logoutRequest(): Promise<void> {
  await apiClient.post<ApiResponse<null>>("/auth/logout");
}

export async function fetchCurrentUserRequest(options?: {
  skipUnauthorizedHandler?: boolean;
}): Promise<User> {
  const response = await apiClient.get<ApiResponse<User>>("/users/me", {
    skipUnauthorizedHandler: options?.skipUnauthorizedHandler,
  });
  return response.data.data;
}
