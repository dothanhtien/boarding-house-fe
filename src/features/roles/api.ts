import { api } from "@/lib/axios";
import type { Role } from "./types";

export const rolesApi = {
  async getRoles(signal?: AbortSignal): Promise<Role[]> {
    const res = await api.get<Role[]>("/roles", { signal });
    return res.data;
  },
};
