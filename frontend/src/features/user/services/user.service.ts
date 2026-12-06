import type { ApiResponse, User } from "@/types/api";
import { apiClient } from "@/utils/apiClient";
import type { UpdateProfilePayload } from "../types/user.types";

export async function getProfile(): Promise<User> {
  const response = await apiClient.get<ApiResponse<User>>("/users/me");
  return response.data.data;
}

export async function updateProfile(
  payload: UpdateProfilePayload,
): Promise<User> {
  const response = await apiClient.patch<ApiResponse<User>>(
    "/users/me",
    payload,
  );
  return response.data.data;
}
