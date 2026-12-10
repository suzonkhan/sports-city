import { describe, expect, it } from "vitest";

import { encodeQrMatrix, qrSvgPath } from "@/lib/qr";

function hasFinderAt(matrix: boolean[][], top: number, left: number) {
  for (let r = 0; r < 7; r++) {
    for (let c = 0; c < 7; c++) {
      const outer = r === 0 || r === 6 || c === 0 || c === 6;
      const inner = r >= 2 && r <= 4 && c >= 2 && c <= 4;
      if (matrix[top + r][left + c] !== (outer || inner)) return false;
    }
  }
  return true;
}

describe("QR code generator", () => {
  it("builds valid finder, timing and dark modules for gate pass payloads", () => {
    const payload = "ABG|ABG-PAD882|padel-in-8|2026-12-12|1110|8F2A9C1D";
    const matrix = encodeQrMatrix(payload);
    const n = matrix.length;
    expect(n).toBe(33); // 49 bytes -> Version 4 (33x33) at EC M

    expect(hasFinderAt(matrix, 0, 0)).toBe(true);
    expect(hasFinderAt(matrix, 0, n - 7)).toBe(true);
    expect(hasFinderAt(matrix, n - 7, 0)).toBe(true);

    // Timing patterns on row 6 and col 6
    for (let i = 8; i < n - 8; i++) {
      expect(matrix[6][i]).toBe(i % 2 === 0);
      expect(matrix[i][6]).toBe(i % 2 === 0);
    }

    // Dark module always set at (size - 8, 8)
    expect(matrix[n - 8][8]).toBe(true);
  });

  it("is deterministic and differs for distinct booking payloads", () => {
    const a = encodeQrMatrix(
      "ABG|ABG-PAD882|padel-in-8|2026-12-12|1110|AAAA1111",
    );
    const a2 = encodeQrMatrix(
      "ABG|ABG-PAD882|padel-in-8|2026-12-12|1110|AAAA1111",
    );
    const b = encodeQrMatrix(
      "ABG|ABG-FUT419|futsal-south-2|2026-12-11|1200|BBBB2222",
    );
    expect(a).toEqual(a2);
    expect(a).not.toEqual(b);

    const svg = qrSvgPath(a, 2);
    expect(svg.viewBox).toBe(`0 0 ${a.length + 4} ${a.length + 4}`);
    expect(svg.path.startsWith("M")).toBe(true);
  });
});
