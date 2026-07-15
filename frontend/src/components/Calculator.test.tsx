import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect, vi, afterEach } from "vitest";
import { Calculator } from "./Calculator";

function stubBackend() {
  vi.stubGlobal(
    "fetch",
    vi.fn().mockImplementation(async (_url: string, init: RequestInit) => {
      const { operation, a, b } = JSON.parse(init.body as string) as {
        operation: string;
        a: number;
        b?: number;
      };
      if (operation === "add") return { ok: true, json: async () => ({ result: a + (b ?? 0) }) };
      if (operation === "divide" && b === 0) {
        return { ok: false, status: 400, json: async () => ({ error: "division by zero" }) };
      }
      return { ok: true, json: async () => ({ result: 0 }) };
    }),
  );
}

describe("Calculator", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("lets a user click digits and see them on the display", async () => {
    const user = userEvent.setup();
    render(<Calculator />);

    await user.click(screen.getByRole("button", { name: "7" }));
    await user.click(screen.getByRole("button", { name: "8" }));

    expect(screen.getByTestId("display")).toHaveTextContent("78");
  });

  it("performs an addition through the UI", async () => {
    stubBackend();
    const user = userEvent.setup();
    render(<Calculator />);

    await user.click(screen.getByRole("button", { name: "4" }));
    await user.click(screen.getByRole("button", { name: "+" }));
    await user.click(screen.getByRole("button", { name: "5" }));
    await user.click(screen.getByRole("button", { name: "=" }));

    await waitFor(() => expect(screen.getByTestId("display")).toHaveTextContent("9"));
  });

  it("shows a visible error message for divide by zero", async () => {
    stubBackend();
    const user = userEvent.setup();
    render(<Calculator />);

    await user.click(screen.getByRole("button", { name: "5" }));
    await user.click(screen.getByRole("button", { name: "\u00F7" }));
    await user.click(screen.getByRole("button", { name: "0" }));
    await user.click(screen.getByRole("button", { name: "=" }));

    await waitFor(() => expect(screen.getByText(/division by zero/i)).toBeInTheDocument());
  });

  it("AC clears the display back to 0", async () => {
    const user = userEvent.setup();
    render(<Calculator />);

    await user.click(screen.getByRole("button", { name: "9" }));
    await user.click(screen.getByRole("button", { name: "AC" }));

    expect(screen.getByTestId("display")).toHaveTextContent("0");
  });
});
