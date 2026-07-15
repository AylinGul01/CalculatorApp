export type Operation =
  | "add"
  | "subtract"
  | "multiply"
  | "divide"
  | "power"
  | "sqrt"
  | "percentage";

export interface CalculateRequest {
  operation: Operation;
  a: number;
  b?: number;
}

interface CalculateSuccessResponse {
  result: number;
}

interface CalculateErrorResponse {
  error: string;
}

/** Thrown when the backend returns a non-2xx response with a JSON error body. */
export class CalculatorApiError extends Error {
  constructor(message: string, public readonly status: number) {
    super(message);
    this.name = "CalculatorApiError";
  }
}

const API_BASE = "/api/v1";

/**
 * Calls the backend `/calculate` endpoint. Throws CalculatorApiError for
 * backend-reported errors (e.g. divide by zero) and a generic Error for
 * network-level failures, so callers can distinguish the two if needed.
 */
export async function calculate(request: CalculateRequest): Promise<number> {
  let response: Response;
  try {
    response = await fetch(`${API_BASE}/calculate`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(request),
    });
  } catch {
    throw new Error("Could not reach the calculator service. Check your connection and try again.");
  }

  const body = (await response.json()) as CalculateSuccessResponse | CalculateErrorResponse;

  if (!response.ok) {
    const message = "error" in body ? body.error : "The calculation could not be completed.";
    throw new CalculatorApiError(message, response.status);
  }

  return (body as CalculateSuccessResponse).result;
}
