import { useCallback, useState } from "react";
import { calculate, CalculatorApiError, type Operation } from "../api/calculatorApi";

/** Binary operations selectable from the keypad's operator row. */
export type BinaryOperator = Extract<Operation, "add" | "subtract" | "multiply" | "divide" | "power">;

export const MAX_DISPLAY_DIGITS = 15;

interface CalculatorState {
  display: string;
  previousValue: number | null;
  pendingOperator: BinaryOperator | null;
  /** True right after an operator/equals/clear, so the next digit starts fresh. */
  overwrite: boolean;
  error: string | null;
  isLoading: boolean;
}

const initialState: CalculatorState = {
  display: "0",
  previousValue: null,
  pendingOperator: null,
  overwrite: true,
  error: null,
  isLoading: false,
};

function formatResult(value: number): string {
  if (!Number.isFinite(value)) {
    return "Error";
  }
  // Keep the display readable: trim floating point noise, cap length.
  const rounded = Number(value.toPrecision(12));
  const str = rounded.toString();
  return str.length > MAX_DISPLAY_DIGITS ? rounded.toExponential(6) : str;
}

export function useCalculator() {
  const [state, setState] = useState<CalculatorState>(initialState);

  const inputDigit = useCallback((digit: string) => {
    setState((s) => {
      if (s.overwrite) {
        return { ...s, display: digit, overwrite: false, error: null };
      }
      if (s.display === "0") {
        return { ...s, display: digit, error: null };
      }
      if (s.display.replace("-", "").length >= MAX_DISPLAY_DIGITS) {
        return s; // ignore further input past the display limit
      }
      return { ...s, display: s.display + digit, error: null };
    });
  }, []);

  const inputDecimal = useCallback(() => {
    setState((s) => {
      if (s.overwrite) {
        return { ...s, display: "0.", overwrite: false, error: null };
      }
      if (s.display.includes(".")) {
        return s;
      }
      return { ...s, display: s.display + ".", error: null };
    });
  }, []);

  const toggleSign = useCallback(() => {
    setState((s) => {
      if (s.display === "0") return s;
      const next = s.display.startsWith("-") ? s.display.slice(1) : "-" + s.display;
      return { ...s, display: next };
    });
  }, []);

  const clear = useCallback(() => {
    setState(initialState);
  }, []);

  const runCalculation = useCallback(
    async (op: Operation, a: number, b?: number): Promise<number | null> => {
      setState((s) => ({ ...s, isLoading: true, error: null }));
      try {
        const result = await calculate({ operation: op, a, b });
        return result;
      } catch (err) {
        const message =
          err instanceof CalculatorApiError
            ? err.message
            : err instanceof Error
              ? err.message
              : "Something went wrong.";
        setState((s) => ({ ...s, error: message, isLoading: false, overwrite: true }));
        return null;
      }
    },
    [],
  );

  const chooseOperation = useCallback(
    async (operator: BinaryOperator) => {
      const current = Number(state.display);

      if (state.pendingOperator !== null && !state.overwrite) {
        const result = await runCalculation(state.pendingOperator, state.previousValue!, current);
        if (result === null) return;
        setState((s) => ({
          ...s,
          display: formatResult(result),
          previousValue: result,
          pendingOperator: operator,
          overwrite: true,
          isLoading: false,
        }));
        return;
      }

      setState((s) => ({
        ...s,
        previousValue: current,
        pendingOperator: operator,
        overwrite: true,
      }));
    },
    [state.display, state.pendingOperator, state.previousValue, state.overwrite, runCalculation],
  );

  const equals = useCallback(async () => {
    if (state.pendingOperator === null || state.previousValue === null) return;

    const current = Number(state.display);
    const result = await runCalculation(state.pendingOperator, state.previousValue, current);
    if (result === null) return;

    setState((s) => ({
      ...s,
      display: formatResult(result),
      previousValue: null,
      pendingOperator: null,
      overwrite: true,
      isLoading: false,
    }));
  }, [state.pendingOperator, state.previousValue, state.display, runCalculation]);

  const sqrt = useCallback(async () => {
    const current = Number(state.display);
    const result = await runCalculation("sqrt", current);
    if (result === null) return;
    setState((s) => ({ ...s, display: formatResult(result), overwrite: true, isLoading: false }));
  }, [state.display, runCalculation]);

  const percent = useCallback(async () => {
    const current = Number(state.display);
    // Convention: 25% -> 0.25 (i.e. 25 percent of 100).
    const result = await runCalculation("percentage", current, 100);
    if (result === null) return;
    setState((s) => ({ ...s, display: formatResult(result), overwrite: true, isLoading: false }));
  }, [state.display, runCalculation]);

  return {
    display: state.display,
    error: state.error,
    isLoading: state.isLoading,
    hasPendingOperation: state.pendingOperator !== null,
    inputDigit,
    inputDecimal,
    toggleSign,
    clear,
    chooseOperation,
    equals,
    sqrt,
    percent,
  };
}
