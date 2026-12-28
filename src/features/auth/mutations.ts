import { useMutation, useQueryClient } from "@tanstack/react-query";
import { authApi } from "./api";
import { authKeys } from "./queries";
import type {
  AuthUser,
  ChangePasswordPayload,
  ForgotPasswordPayload,
  LoginPayload,
  LoginResponse,
  RegisterPayload,
  ResendVerificationEmailPayload,
  ResetPasswordPayload,
  UpdateMePayload,
  VerifyEmailPayload,
} from "./types";
import { notificationKeys } from "@/features/notifications/queries";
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
      queryClient.removeQueries({ queryKey: notificationKeys.all });
      queryClient.setQueryData(authKeys.me(), data);
      setSessionMarker();
    },
  });
}

export function useRegister() {
  return useMutation<AuthUser, ApiError, RegisterPayload>({
    mutationFn: (payload) => authApi.register(payload),
  });
}

export function useVerifyEmail() {
  const queryClient = useQueryClient();

  return useMutation<void, ApiError, VerifyEmailPayload>({
    mutationFn: (payload) => authApi.verifyEmail(payload),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: authKeys.me() }),
  });
}

export function useResendVerificationEmail() {
  return useMutation<void, ApiError, ResendVerificationEmailPayload>({
    mutationFn: (payload) => authApi.resendVerificationEmail(payload),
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

export function useForgotPassword() {
  return useMutation<void, ApiError, ForgotPasswordPayload>({
    mutationFn: (payload) => authApi.forgotPassword(payload),
  });
}

export function useResetPassword() {
  return useMutation<void, ApiError, ResetPasswordPayload>({
    mutationFn: (payload) => authApi.resetPassword(payload),
  });
}

export function useChangePassword() {
  return useMutation<void, ApiError, ChangePasswordPayload>({
    mutationFn: (payload) => authApi.changePassword(payload),
  });
}

export function useUpdateMe() {
  const queryClient = useQueryClient();

  return useMutation<AuthUser, ApiError, UpdateMePayload>({
    mutationFn: (payload) => authApi.updateMe(payload),
    onSuccess: (data) => queryClient.setQueryData(authKeys.me(), data),
  });
}
