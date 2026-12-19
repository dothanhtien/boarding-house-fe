import { describe, expect, it } from "vitest";
import { AxiosError, type InternalAxiosRequestConfig } from "axios";
import { api } from "./axios";

const failWith =
  (status: number, data: unknown) => (config: InternalAxiosRequestConfig) =>
    Promise.reject(
      new AxiosError("Request failed", "ERR_BAD_RESPONSE", config, null, {
        status,
        statusText: "",
        data,
        headers: {},
        config,
      }),
    );

describe("api error interceptor", () => {
  it("keeps errorCode and retryAfterSeconds from problem details", async () => {
    const request = api.post(
      "/auth/verify-email/resend",
      { email: "a@example.com" },
      {
        adapter: failWith(429, {
          status: 429,
          detail: "Too many verification emails",
          errorCode: "rate_limited",
          retryAfterSeconds: 42,
        }),
      },
    );

    await expect(request).rejects.toEqual({
      status: 429,
      message: "Too many verification emails",
      errors: undefined,
      errorCode: "rate_limited",
      retryAfterSeconds: 42,
    });
  });

  it("leaves errorCode undefined when the backend sends none", async () => {
    const request = api.post(
      "/auth/login",
      {},
      { adapter: failWith(409, { detail: "Email or phone already in use" }) },
    );

    await expect(request).rejects.toMatchObject({
      status: 409,
      message: "Email or phone already in use",
      errorCode: undefined,
      retryAfterSeconds: undefined,
    });
  });
});
