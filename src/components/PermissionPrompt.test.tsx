import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { OliEvent } from "../types";

type Pending = Extract<OliEvent, { type: "permission_request" }>["data"];

const { state } = vi.hoisted(() => ({
  state: {
    pending: null as Pending | null,
    respond: vi.fn(),
  },
}));

vi.mock("../context/AppContext", () => ({
  useApp: () => ({
    pendingPermission: state.pending,
    respondPermission: state.respond,
  }),
}));

import { PermissionPrompt } from "./PermissionPrompt";

afterEach(() => {
  cleanup();
  state.pending = null;
  state.respond.mockClear();
});

describe("PermissionPrompt", () => {
  it("renders nothing when no permission is pending", () => {
    const { container } = render(<PermissionPrompt />);
    expect(container.firstChild).toBeNull();
  });

  it("shows the request and sends the chosen decision", () => {
    state.pending = {
      id: "perm-42",
      description: "write to /tmp/out.txt",
      options: ["once", "session", "deny"],
      default: "deny",
      timeout: 120,
    };
    render(<PermissionPrompt />);
    expect(screen.getByText("permission required")).toBeTruthy();
    expect(screen.getByText("write to /tmp/out.txt")).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "allow once" }));
    expect(state.respond).toHaveBeenCalledWith("once");
  });
});
