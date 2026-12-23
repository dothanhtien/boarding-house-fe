import { api } from "@/lib/axios";
import { multipartConfig, toFormData } from "@/utils/multipart";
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

export const authApi = {
  async login(payload: LoginPayload): Promise<LoginResponse> {
    const res = await api.post<LoginResponse>("/auth/login", payload);
    return res.data;
  },

  async register(payload: RegisterPayload): Promise<AuthUser> {
    const res = await api.post<AuthUser>("/auth/register", payload);
    return res.data;
  },

  async verifyEmail(payload: VerifyEmailPayload): Promise<void> {
    await api.post("/auth/verify-email", payload);
  },

  async resendVerificationEmail(
    payload: ResendVerificationEmailPayload,
  ): Promise<void> {
    await api.post("/auth/verify-email/resend", payload);
  },

  async forgotPassword(payload: ForgotPasswordPayload): Promise<void> {
    await api.post("/auth/password/forgot", payload);
  },

  async resetPassword(payload: ResetPasswordPayload): Promise<void> {
    await api.post("/auth/password/reset", payload);
  },

  async changePassword(payload: ChangePasswordPayload): Promise<void> {
    await api.put("/auth/me/password", payload);
  },

  async updateMe(payload: UpdateMePayload): Promise<AuthUser> {
    const res = await api.patch<AuthUser>("/auth/me", payload);
    return res.data;
  },

  async getMe(): Promise<LoginResponse> {
    const res = await api.get<LoginResponse>("/auth/me");
    return res.data;
  },

  async logout(): Promise<void> {
    await api.post("/auth/logout");
  },

  async updateMyAvatar(file: File): Promise<void> {
    await api.put(
      "/auth/me/avatar",
      toFormData({ file: [file] }),
      multipartConfig(),
    );
  },

  async deleteMyAvatar(): Promise<void> {
    await api.delete("/auth/me/avatar");
  },
};
