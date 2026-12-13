import { describe, it, expect } from "vitest";
import {
  toBaseUnits,
  formatToken,
  formatPercent,
  explorerTxUrl,
  BASE_UNITS_DECIMALS,
} from "@/lib/stellar/client";
import { validateMemo } from "@/lib/stellar/trustline";

describe("toBaseUnits", () => {
  it("converts whole amounts", () => {
    expect(toBaseUnits("1")).toBe(10n ** BigInt(BASE_UNITS_DECIMALS));
    expect(toBaseUnits("12")).toBe(120_000_000n);
  });

  it("converts fractional amounts", () => {
    expect(toBaseUnits("0.0000001")).toBe(1n);
    expect(toBaseUnits("1.5")).toBe(15_000_000n);
    expect(toBaseUnits(" 2.25 ")).toBe(22_500_000n);
  });

  it("rejects malformed input", () => {
    expect(() => toBaseUnits("abc")).toThrow();
    expect(() => toBaseUnits("-1")).toThrow();
    expect(() => toBaseUnits("1.12345678")).toThrow();
    expect(() => toBaseUnits("1,5")).toThrow();
    expect(() => toBaseUnits("")).toThrow();
  });

  it("rejects zero and sub-unit amounts", () => {
    expect(() => toBaseUnits("0")).toThrow();
    expect(() => toBaseUnits("0.0")).toThrow();
  });
});

describe("formatToken", () => {
  it("formats base units and trims trailing zeros", () => {
    expect(formatToken(10_000_000n)).toBe("1");
    expect(formatToken(15_000_000n)).toBe("1.5");
    expect(formatToken("12345678")).toBe("1.2345678");
  });

  it("keeps the sign for negative values", () => {
    expect(formatToken(-15_000_000n)).toBe("-1.5");
  });

  it("respects maxDecimals", () => {
    expect(formatToken(12_345_678n, 2)).toBe("1.23");
  });

  it("returns a placeholder for unparsable input", () => {
    expect(formatToken("not-a-number")).toBe("—");
  });
});

describe("formatPercent", () => {
  it("formats a fraction as a percentage", () => {
    expect(formatPercent(0.05)).toBe("5.00%");
    expect(formatPercent(1)).toBe("100.00%");
  });

  it("returns a placeholder for missing values", () => {
    expect(formatPercent(null)).toBe("—");
    expect(formatPercent(undefined)).toBe("—");
    expect(formatPercent(Number.NaN)).toBe("—");
  });
});

describe("explorerTxUrl", () => {
  it("uses stellar.expert for Stellar transactions", () => {
    expect(explorerTxUrl("abc")).toBe("https://stellar.expert/explorer/testnet/tx/abc");
  });

  it("picks the EVM explorer by chain id", () => {
    expect(explorerTxUrl("0x1", "evm", 137)).toContain("polygonscan.com");
    expect(explorerTxUrl("0x1", "evm", 1)).toContain("etherscan.io");
  });
});

describe("validateMemo", () => {
  it("accepts text up to 28 bytes", () => {
    expect(validateMemo("hello").valid).toBe(true);
    expect(validateMemo("a".repeat(28), "text").valid).toBe(true);
  });

  it("counts UTF-8 bytes, not characters", () => {
    // 15 characters, 30 bytes.
    expect(validateMemo("é".repeat(15), "text").valid).toBe(false);
  });

  it("rejects text longer than 28 bytes", () => {
    const result = validateMemo("a".repeat(29), "text");
    expect(result.valid).toBe(false);
    expect(result.error).toBeTruthy();
  });

  it("validates numeric memo ids", () => {
    expect(validateMemo("0", "id").valid).toBe(true);
    expect(validateMemo("9223372036854775807", "id").valid).toBe(true);
    expect(validateMemo("9223372036854775808", "id").valid).toBe(false);
    expect(validateMemo("-1", "id").valid).toBe(false);
    expect(validateMemo("abc", "id").valid).toBe(false);
  });

  it("requires 32-byte hex for hash memos", () => {
    expect(validateMemo("a".repeat(64), "hash").valid).toBe(true);
    expect(validateMemo("a".repeat(63), "hash").valid).toBe(false);
    expect(validateMemo("z".repeat(64), "hash").valid).toBe(false);
  });

  it("treats an empty memo as valid", () => {
    expect(validateMemo("").valid).toBe(true);
  });
});
