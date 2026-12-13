import { describe, it, expect, vi, afterEach } from "vitest";
import { apiGet } from "@/lib/hooks/use-spg";

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("apiGet", () => {
  it("returns parsed JSON on success", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        status: 200,
        statusText: "OK",
        json: async () => ({ ok: true }),
      }),
    );

    await expect(apiGet<{ ok: boolean }>("/v1/stats")).resolves.toEqual({ ok: true });
  });

  it("includes the backend error detail and status on failure", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: false,
        status: 500,
        statusText: "Internal Server Error",
        json: async () => ({ error: "boom" }),
      }),
    );

    await expect(apiGet("/v1/stats")).rejects.toThrow(/500.*boom/s);
  });

  it("handles a non-JSON error body", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: false,
        status: 502,
        statusText: "Bad Gateway",
        json: async () => {
          throw new Error("not json");
        },
      }),
    );

    await expect(apiGet("/v1/stats")).rejects.toThrow(/502/);
  });
});
