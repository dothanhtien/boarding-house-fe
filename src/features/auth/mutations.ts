import { useMutation, useQueryClient } from "@tanstack/react-query";
import { authApi } from "./api";
import { authKeys } from "./queries";
import type { LoginPayload, LoginResponse } from "./types";
import { tenantPortalKeys } from "@/features/tenant-portal/queries";
import { tenantProfileKeys } from "@/features/tenant-profiles/queries";
import { ROUTES } from "@/config/routeDefinition";
import type { ApiError } from "@/lib/axios";
import { useOrganizationStore } from "@/store/organizationStore";
import { clearSessionMarker, setSessionMarker } from "@/utils/sessionMarker";

export function useLogin() {
  const queryClient = useQueryClient();

  return useMutation<LoginResponse, ApiError, LoginPayload>({
    mutationFn: (payload: LoginPayload) => authApi.login(payload),
    onSuccess: (data) => {
      queryClient.removeQueries({ queryKey: tenantPortalKeys.all });
      queryClient.removeQueries({ queryKey: tenantProfileKeys.all });
      queryClient.setQueryData(authKeys.me(), data);
      setSessionMarker();
    },
  });
}

export function useLogout() {
  return useMutation<void, ApiError>({
    mutationFn: () => authApi.logout(),
    onSuccess: () => {
      clearSessionMarker();
      useOrganizationStore.getState().clearSelectedOrganizationId();
      window.location.replace(ROUTES.signIn);
    },
  });
}

export function useUpdateMyAvatar() {
  const queryClient = useQueryClient();

  return useMutation<void, ApiError, File>({
    mutationFn: (file) => authApi.updateMyAvatar(file),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: authKeys.me() }),
  });
}

export function useDeleteMyAvatar() {
  const queryClient = useQueryClient();

  return useMutation<void, ApiError>({
    mutationFn: () => authApi.deleteMyAvatar(),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: authKeys.me() }),
  });
}
