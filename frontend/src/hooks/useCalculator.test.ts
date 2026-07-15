import { act, renderHook, waitFor } from "@testing-library/react";
import { describe, it, expect, vi, afterEach } from "vitest";
import { useCalculator } from "./useCalculator";

/** Stubs global fetch to respond as the real backend would for a given operation. */
function stubBackend() {
  vi.stubGlobal(
    "fetch",
    vi.fn().mockImplementation(async (_url: string, init: RequestInit) => {
      const body = JSON.parse(init.body as string) as { operation: string; a: number; b?: number };
      const { operation, a, b } = body;

      const ops: Record<string, () => number | null> = {
        add: () => a + (b ?? 0),
        subtract: () => a - (b ?? 0),
        multiply: () => a * (b ?? 0),
        divide: () => (b === 0 ? null : a / (b ?? 1)),
        power: () => Math.pow(a, b ?? 0),
        sqrt: () => (a < 0 ? null : Math.sqrt(a)),
        percentage: () => (a / 100) * (b ?? 0),
      };

      const result = ops[operation]?.();
      if (result === null || result === undefined) {
        return {
          ok: false,
          status: 400,
          json: async () => ({ error: "division by zero" }),
        };
      }
      return { ok: true, json: async () => ({ result }) };
    }),
  );
}

describe("useCalculator", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("builds up a multi-digit number", () => {
    const { result } = renderHook(() => useCalculator());
    act(() => result.current.inputDigit("4"));
    act(() => result.current.inputDigit("2"));
    expect(result.current.display).toBe("42");
  });

  it("handles decimal input, ignoring a second decimal point", () => {
    const { result } = renderHook(() => useCalculator());
    act(() => result.current.inputDigit("3"));
    act(() => result.current.inputDecimal());
    act(() => result.current.inputDigit("1"));
    act(() => result.current.inputDecimal());
    expect(result.current.display).toBe("3.1");
  });

  it("performs addition end-to-end via chooseOperation + equals", async () => {
    stubBackend();
    const { result } = renderHook(() => useCalculator());

    act(() => result.current.inputDigit("2"));
    await act(async () => result.current.chooseOperation("add"));
    act(() => result.current.inputDigit("3"));
    await act(async () => result.current.equals());

    await waitFor(() => expect(result.current.display).toBe("5"));
  });

  it("chains operations (2 + 3 * 4 evaluated left-to-right = 20)", async () => {
    stubBackend();
    const { result } = renderHook(() => useCalculator());

    act(() => result.current.inputDigit("2"));
    await act(async () => result.current.chooseOperation("add"));
    act(() => result.current.inputDigit("3"));
    await act(async () => result.current.chooseOperation("multiply"));
    act(() => result.current.inputDigit("4"));
    await act(async () => result.current.equals());

    await waitFor(() => expect(result.current.display).toBe("20"));
  });

  it("surfaces a backend error (divide by zero) without crashing", async () => {
    stubBackend();
    const { result } = renderHook(() => useCalculator());

    act(() => result.current.inputDigit("5"));
    await act(async () => result.current.chooseOperation("divide"));
    act(() => result.current.inputDigit("0"));
    await act(async () => result.current.equals());

    await waitFor(() => expect(result.current.error).toMatch(/division by zero/i));
  });

  it("clear resets to the initial state", async () => {
    stubBackend();
    const { result } = renderHook(() => useCalculator());

    act(() => result.current.inputDigit("7"));
    act(() => result.current.clear());

    expect(result.current.display).toBe("0");
    expect(result.current.error).toBeNull();
  });

  it("computes sqrt as a unary operation", async () => {
    stubBackend();
    const { result } = renderHook(() => useCalculator());

    act(() => result.current.inputDigit("9"));
    await act(async () => result.current.sqrt());

    await waitFor(() => expect(result.current.display).toBe("3"));
  });
});
