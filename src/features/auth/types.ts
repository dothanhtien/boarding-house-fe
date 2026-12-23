import { UserOrganizationMembership, UserRole } from "../users/types";

export type LoginPayload = {
  identifier: string;
  password: string;
};

export type AuthUser = {
  id: string;
  email: string | null;
  emailVerifiedAt: string | null;
  awaitingEmailVerification: boolean;
  phone: string | null;
  fullName: string;
  avatarUrl: string | null;
  lastLoginAt: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string | null;
  platformRole: UserRole | null;
  organizations: UserOrganizationMembership[];
};

export type LoginResponse = AuthUser;

export type RegisterPayload = {
  fullName: string;
  email?: string;
  phone?: string;
  password: string;
  passwordConfirmation: string;
};

export type VerifyEmailPayload = {
  token: string;
};

export type ResendVerificationEmailPayload = {
  email: string;
};

export type ForgotPasswordPayload = {
  email: string;
};

export type ResetPasswordPayload = {
  token: string;
  password: string;
  passwordConfirmation: string;
};

export type ChangePasswordPayload = {
  currentPassword: string;
  newPassword: string;
  newPasswordConfirmation: string;
};

export type UpdateMePayload = {
  fullName: string;
};
