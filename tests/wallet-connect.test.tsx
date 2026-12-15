import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { useWallet } from "@/components/wallet/wallet-provider";
import { WalletConnect } from "@/components/wallet/wallet-connect";

vi.mock("@/components/wallet/wallet-provider", () => ({ useWallet: vi.fn() }));

const PUBLIC_KEY = "GCRYCZKNP7LC6EXKGKMGBBS6VDGIU5SCMFNXTESOIQUSWYBG3NDXR5YA";
const connectFreighter = vi.fn();
const disconnect = vi.fn();

function mockWallet(over: Partial<ReturnType<typeof useWallet>>) {
  vi.mocked(useWallet).mockReturnValue({
    account: null,
    isConnecting: false,
    error: null,
    connectFreighter,
    connectEvm: vi.fn(),
    disconnect,
    signTransaction: vi.fn(),
    getNetwork: vi.fn(),
    ...over,
  } as ReturnType<typeof useWallet>);
}

beforeEach(() => {
  vi.clearAllMocks();
  mockWallet({});
});

describe("WalletConnect", () => {
  it("shows a disabled connecting state while Freighter is being reached", () => {
    mockWallet({ isConnecting: true });
    render(<WalletConnect />);
    const button = screen.getByRole("button", { name: /connecting/i });
    expect(button).toBeDisabled();
  });

  it("shows the wallet error and retries the Freighter connection", () => {
    mockWallet({ error: "Freighter wallet not detected." });
    render(<WalletConnect />);
    expect(screen.getByText("Freighter wallet not detected.")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /retry/i }));
    expect(connectFreighter).toHaveBeenCalledOnce();
  });

  it("starts the Freighter connection from the disconnected state", () => {
    render(<WalletConnect />);
    fireEvent.click(screen.getByRole("button", { name: /connect freighter/i }));
    expect(connectFreighter).toHaveBeenCalledOnce();
  });

  it("shows the connected account, copies the address, and disconnects", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", {
      value: { writeText },
      configurable: true,
    });
    mockWallet({
      account: { kind: "freighter", publicKey: PUBLIC_KEY, network: "testnet" },
    });
    render(<WalletConnect />);

    expect(screen.getByText("Freighter")).toBeInTheDocument();
    expect(screen.getByText("testnet")).toBeInTheDocument();
    expect(screen.getByText("GCRYCZ…R5YA")).toBeInTheDocument();

    fireEvent.click(screen.getByTitle("Click to copy address"));
    await waitFor(() => expect(writeText).toHaveBeenCalledWith(PUBLIC_KEY));

    fireEvent.click(screen.getByTitle("Disconnect"));
    expect(disconnect).toHaveBeenCalledOnce();
  });
});
