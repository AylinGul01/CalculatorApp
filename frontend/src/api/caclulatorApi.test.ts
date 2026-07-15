import { describe, it, expect, vi, afterEach } from "vitest";
import { calculate, CalculatorApiError } from "./calculatorApi";

describe("calculatorApi", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("returns the result on a successful call", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({ result: 5 }),
      }),
    );

    const result = await calculate({ operation: "add", a: 2, b: 3 });
    expect(result).toBe(5);
    expect(fetch).toHaveBeenCalledWith(
      "/api/v1/calculate",
      expect.objectContaining({
        method: "POST",
        body: JSON.stringify({ operation: "add", a: 2, b: 3 }),
      }),
    );
  });

  it("throws CalculatorApiError with the backend message on a 400", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: false,
        status: 400,
        json: async () => ({ error: "division by zero" }),
      }),
    );

    await expect(calculate({ operation: "divide", a: 1, b: 0 })).rejects.toMatchObject({
      message: "division by zero",
      status: 400,
    });
  });

  it("throws CalculatorApiError instance specifically", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: false,
        status: 422,
        json: async () => ({ error: "unknown operation" }),
      }),
    );

    await expect(calculate({ operation: "add", a: 1, b: 2 })).rejects.toBeInstanceOf(CalculatorApiError);
  });

  it("throws a generic error when the network request fails", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockRejectedValue(new Error("network down")),
    );

    await expect(calculate({ operation: "add", a: 1, b: 2 })).rejects.toThrow(/could not reach/i);
  });
});
