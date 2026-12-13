import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { useMarkets } from "@/lib/hooks/use-spg";
import { MarketsTable } from "@/components/lending/markets-table";

vi.mock("@/lib/hooks/use-spg", () => ({ useMarkets: vi.fn() }));

const reload = vi.fn();

function mockMarkets(over: Partial<ReturnType<typeof useMarkets>>) {
  vi.mocked(useMarkets).mockReturnValue({
    markets: [],
    loading: false,
    error: null,
    reload,
    ...over,
  } as ReturnType<typeof useMarkets>);
}

beforeEach(() => {
  vi.clearAllMocks();
});

describe("MarketsTable", () => {
  it("shows a loading state before the first response", () => {
    mockMarkets({ loading: true });
    render(<MarketsTable />);
    expect(screen.getByText(/Loading markets/)).toBeInTheDocument();
  });

  it("shows the backend error and retries on demand", () => {
    mockMarkets({ error: "502 Bad Gateway" });
    render(<MarketsTable />);
    expect(screen.getByRole("alert").textContent).toContain("502 Bad Gateway");
    fireEvent.click(screen.getByRole("button", { name: /retry/i }));
    expect(reload).toHaveBeenCalledOnce();
  });

  it("explains an empty index instead of rendering an empty table", () => {
    mockMarkets({});
    render(<MarketsTable />);
    expect(screen.getByText(/No lending activity/)).toBeInTheDocument();
    expect(screen.queryByRole("table")).toBeNull();
  });

  it("renders formatted market rows", () => {
    mockMarkets({
      markets: [
        {
          asset: "XLM",
          totalSupply: "1000000000",
          totalBorrow: "250000000",
          utilization: 0.25,
          supplyApy: 0.0125,
          borrowApy: 0.05,
        },
      ] as ReturnType<typeof useMarkets>["markets"],
    });
    render(<MarketsTable />);

    expect(screen.getByRole("table")).toBeInTheDocument();
    expect(screen.getByText("XLM")).toBeInTheDocument();
    expect(screen.getByText("100 XLM")).toBeInTheDocument();
    expect(screen.getByText("25 XLM")).toBeInTheDocument();
    expect(screen.getByText("1.25%")).toBeInTheDocument();
    expect(screen.getByText("5.00%")).toBeInTheDocument();
  });
});
