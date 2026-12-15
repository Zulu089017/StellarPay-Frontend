import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { useWallet } from "@/components/wallet/wallet-provider";
import { BridgeWidget } from "@/components/bridge/bridge-widget";

vi.mock("@/components/wallet/wallet-provider", () => ({ useWallet: vi.fn() }));

const PUBLIC_KEY = "GCRYCZKNP7LC6EXKGKMGBBS6VDGIU5SCMFNXTESOIQUSWYBG3NDXR5YA";

function mockWallet(
  account: {
    kind: "freighter";
    publicKey: string;
    network: "testnet";
  } | null,
) {
  vi.mocked(useWallet).mockReturnValue({
    account,
    isConnecting: false,
    error: null,
    connectFreighter: vi.fn(),
    connectEvm: vi.fn(),
    disconnect: vi.fn(),
    signTransaction: vi.fn(),
    getNetwork: vi.fn(),
  } as unknown as ReturnType<typeof useWallet>);
}

beforeEach(() => {
  vi.clearAllMocks();
  mockWallet(null);
});

describe("BridgeWidget", () => {
  it("validates the entered amount with the 7-decimal parser", () => {
    render(<BridgeWidget />);
    const input = screen.getByLabelText(/amount/i);

    fireEvent.change(input, { target: { value: "abc" } });
    expect(screen.getByRole("alert").textContent).toMatch(/positive amount.*7 decimal/i);
    expect(input).toHaveAttribute("aria-invalid", "true");

    fireEvent.change(input, { target: { value: "1.12345678" } });
    expect(screen.getByRole("alert").textContent).toMatch(/7 decimal/i);

    fireEvent.change(input, { target: { value: "0" } });
    expect(screen.getByRole("alert").textContent).toMatch(/greater than zero/i);

    fireEvent.change(input, { target: { value: "1.5" } });
    expect(screen.queryByRole("alert")).toBeNull();
    expect(input).not.toHaveAttribute("aria-invalid");
  });

  it("switches between wrap and unwrap modes", () => {
    render(<BridgeWidget />);
    expect(screen.getByLabelText(/source token/i)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /wrap unavailable/i })).toBeDisabled();

    fireEvent.click(screen.getByRole("button", { name: "Unwrap" }));
    expect(screen.getByLabelText(/wrapped token/i)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /unwrap unavailable/i })).toBeDisabled();
  });

  it("selects the source chain independently from wrap mode", () => {
    render(<BridgeWidget />);
    const ethereum = screen.getByRole("button", { name: /ethereum/i });
    const polygon = screen.getByRole("button", { name: /polygon/i });

    expect(ethereum).toHaveAttribute("aria-pressed", "true");
    expect(polygon).toHaveAttribute("aria-pressed", "false");
    expect(screen.getByText("Bridge status").parentElement?.textContent).toContain("not deployed");

    fireEvent.click(polygon);
    expect(polygon).toHaveAttribute("aria-pressed", "true");
    expect(ethereum).toHaveAttribute("aria-pressed", "false");
  });

  it("shows the connected Freighter destination address", () => {
    mockWallet({ kind: "freighter", publicKey: PUBLIC_KEY, network: "testnet" });
    render(<BridgeWidget />);
    expect(screen.getByText("GCRYCZ…R5YA")).toBeInTheDocument();
  });
});
