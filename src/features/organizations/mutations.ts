import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ApiError } from "@/lib/axios";
import { authKeys } from "@/features/auth/queries";
import { organizationsApi } from "./api";
import { organizationKeys } from "./queries";
import {
  AddOrganizationMemberPayload,
  CreateOrganizationPayload,
  LookupMemberCandidateParams,
  MemberCandidate,
  Organization,
  OrganizationMember,
  OrganizationSettings,
  UpdateOrganizationMemberPayload,
  UpdateOrganizationPayload,
  UpdateOrganizationSettingsPayload,
} from "./types";

export function useCreateOrganization() {
  const queryClient = useQueryClient();

  return useMutation<Organization, ApiError, CreateOrganizationPayload>({
    mutationFn: (payload) => organizationsApi.createOrganization(payload),
    onSuccess(data) {
      queryClient.setQueryData(organizationKeys.detail(data.id), data);
      queryClient.invalidateQueries({ queryKey: organizationKeys.lists() });
    },
  });
}

export function useUpdateOrganization() {
  const queryClient = useQueryClient();

  return useMutation<
    Organization,
    ApiError,
    { id: string; payload: UpdateOrganizationPayload }
  >({
    mutationFn: ({ id, payload }) =>
      organizationsApi.updateOrganization(id, payload),
    onSuccess(data, { id, payload }) {
      queryClient.setQueryData(organizationKeys.detail(id), data);
      queryClient.invalidateQueries({ queryKey: organizationKeys.lists() });
      if (payload.ownerId !== undefined) {
        queryClient.invalidateQueries({ queryKey: authKeys.me() });
      }
    },
  });
}

export function useDeleteOrganization() {
  const queryClient = useQueryClient();

  return useMutation<void, ApiError, string>({
    mutationFn: (id) => organizationsApi.deleteOrganization(id),
    onSuccess(_data, id) {
      queryClient.removeQueries({ queryKey: organizationKeys.detail(id) });
      queryClient.removeQueries({ queryKey: organizationKeys.settings(id) });
      queryClient.invalidateQueries({
        queryKey: organizationKeys.lists(),
        refetchType: "none",
      });
    },
  });
}

export function useUpdateOrganizationSettings() {
  const queryClient = useQueryClient();

  return useMutation<
    OrganizationSettings,
    ApiError,
    { id: string; payload: UpdateOrganizationSettingsPayload }
  >({
    mutationFn: ({ id, payload }) =>
      organizationsApi.updateOrganizationSettings(id, payload),
    onSuccess(data, { id }) {
      queryClient.setQueryData(organizationKeys.settings(id), data);
    },
  });
}

// Exact phone/email lookup for organization admins, who can't list users.
export function useLookupMemberCandidate() {
  return useMutation<
    MemberCandidate,
    ApiError,
    { organizationId: string; params: LookupMemberCandidateParams }
  >({
    mutationFn: ({ organizationId, params }) =>
      organizationsApi.lookupMemberCandidate(organizationId, params),
  });
}

export function useAddOrganizationMember() {
  const queryClient = useQueryClient();

  return useMutation<
    OrganizationMember,
    ApiError,
    { organizationId: string; payload: AddOrganizationMemberPayload }
  >({
    mutationFn: ({ organizationId, payload }) =>
      organizationsApi.addMember(organizationId, payload),
    onSuccess(_data, { organizationId }) {
      queryClient.invalidateQueries({
        queryKey: organizationKeys.detail(organizationId),
      });
    },
  });
}

export function useUpdateOrganizationMemberRole() {
  const queryClient = useQueryClient();

  return useMutation<
    OrganizationMember,
    ApiError,
    {
      organizationId: string;
      memberId: string;
      payload: UpdateOrganizationMemberPayload;
    }
  >({
    mutationFn: ({ organizationId, memberId, payload }) =>
      organizationsApi.updateMemberRole(organizationId, memberId, payload),
    onSuccess(_data, { organizationId }) {
      queryClient.invalidateQueries({
        queryKey: organizationKeys.detail(organizationId),
      });
    },
  });
}

export function useRemoveOrganizationMember() {
  const queryClient = useQueryClient();

  return useMutation<
    void,
    ApiError,
    { organizationId: string; memberId: string }
  >({
    mutationFn: ({ organizationId, memberId }) =>
      organizationsApi.removeMember(organizationId, memberId),
    onSuccess(_data, { organizationId }) {
      queryClient.invalidateQueries({
        queryKey: organizationKeys.detail(organizationId),
      });
    },
  });
}
