import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { useAuth } from "@/features/auth";
import { useLocale } from "@/hooks/useLocale";
import { extractApiError } from "@/utils/apiClient";
import { getProfile, updateProfile } from "../services/user.service";
import type { UpdateProfilePayload } from "../types/user.types";

export const USER_PROFILE_QUERY_KEY = ["user", "me"] as const;

export function useProfileQuery() {
  const { isAuthenticated } = useAuth();

  return useQuery({
    queryKey: USER_PROFILE_QUERY_KEY,
    queryFn: getProfile,
    enabled: isAuthenticated,
  });
}

export function useUpdateProfileMutation() {
  const queryClient = useQueryClient();
  const { updateUser } = useAuth();
  const { t } = useLocale();

  return useMutation({
    mutationFn: (payload: UpdateProfilePayload) => updateProfile(payload),
    onSuccess: (updatedUser) => {
      updateUser(updatedUser);
      queryClient.setQueryData(USER_PROFILE_QUERY_KEY, updatedUser);
      void queryClient.invalidateQueries({ queryKey: ["bills", "summary"] });
      toast.success(t("profile.savedToast"));
    },
    onError: (error) => {
      toast.error(extractApiError(error).message);
    },
  });
}
