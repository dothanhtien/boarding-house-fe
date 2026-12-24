import { api } from "@/lib/axios";
import type {
  CompleteDepositReturnPayload,
  CreateDepositReturnPayload,
  DepositReturnDetail,
  GetDepositReturnsParams,
  GetDepositReturnsResponse,
  UpdateDepositReturnPayload,
} from "./types";

export const depositReturnsApi = {
  async getDepositReturns(
    params: GetDepositReturnsParams,
    signal?: AbortSignal,
  ): Promise<GetDepositReturnsResponse> {
    const res = await api.get<GetDepositReturnsResponse>("/deposit-returns", {
      params,
      signal,
    });
    return res.data;
  },

  async getDepositReturn(
    id: string,
    signal?: AbortSignal,
  ): Promise<DepositReturnDetail> {
    const res = await api.get<DepositReturnDetail>(`/deposit-returns/${id}`, {
      signal,
    });
    return res.data;
  },

  async createDepositReturn(
    leaseId: string,
    payload: CreateDepositReturnPayload,
  ): Promise<DepositReturnDetail> {
    const res = await api.post<DepositReturnDetail>(
      `/leases/${leaseId}/deposit-returns`,
      payload,
    );
    return res.data;
  },

  async updateDepositReturn(
    id: string,
    payload: UpdateDepositReturnPayload,
  ): Promise<DepositReturnDetail> {
    const res = await api.patch<DepositReturnDetail>(
      `/deposit-returns/${id}`,
      payload,
    );
    return res.data;
  },

  async cancelDepositReturn(id: string): Promise<DepositReturnDetail> {
    const res = await api.post<DepositReturnDetail>(
      `/deposit-returns/${id}/cancel`,
    );
    return res.data;
  },

  async completeDepositReturn(
    id: string,
    payload: CompleteDepositReturnPayload,
  ): Promise<DepositReturnDetail> {
    const res = await api.post<DepositReturnDetail>(
      `/deposit-returns/${id}/complete`,
      payload,
    );
    return res.data;
  },
};
