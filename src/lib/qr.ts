/**
 * Pure TypeScript ISO/IEC 18004 QR Code encoder (Byte mode, Error Correction M,
 * Versions 1-8). Produces deterministic, scannable QR matrices with zero
 * runtime dependencies.
 */

type EcBlockSpec = {
  totalCodewords: number;
  ecPerBlock: number;
  groups: readonly { count: number; dataCodewords: number }[];
  alignment: readonly number[];
};

const VERSION_SPECS: readonly EcBlockSpec[] = [
  // Index 0 unused (versions are 1-based)
  { totalCodewords: 0, ecPerBlock: 0, groups: [], alignment: [] },
  // V1 (21x21)
  {
    totalCodewords: 26,
    ecPerBlock: 10,
    groups: [{ count: 1, dataCodewords: 16 }],
    alignment: [],
  },
  // V2 (25x25)
  {
    totalCodewords: 44,
    ecPerBlock: 16,
    groups: [{ count: 1, dataCodewords: 28 }],
    alignment: [6, 18],
  },
  // V3 (29x29)
  {
    totalCodewords: 70,
    ecPerBlock: 26,
    groups: [{ count: 1, dataCodewords: 44 }],
    alignment: [6, 22],
  },
  // V4 (33x33)
  {
    totalCodewords: 100,
    ecPerBlock: 18,
    groups: [{ count: 2, dataCodewords: 32 }],
    alignment: [6, 26],
  },
  // V5 (37x37)
  {
    totalCodewords: 134,
    ecPerBlock: 24,
    groups: [{ count: 2, dataCodewords: 43 }],
    alignment: [6, 30],
  },
  // V6 (41x41)
  {
    totalCodewords: 172,
    ecPerBlock: 16,
    groups: [{ count: 4, dataCodewords: 27 }],
    alignment: [6, 34],
  },
  // V7 (45x45)
  {
    totalCodewords: 196,
    ecPerBlock: 18,
    groups: [{ count: 4, dataCodewords: 31 }],
    alignment: [6, 22, 38],
  },
  // V8 (49x49)
  {
    totalCodewords: 242,
    ecPerBlock: 22,
    groups: [
      { count: 2, dataCodewords: 38 },
      { count: 2, dataCodewords: 39 },
    ],
    alignment: [6, 24, 42],
  },
];

// GF(256) lookup tables with primitive polynomial x^8 + x^4 + x^3 + x^2 + 1 (0x11d)
const GF_EXP = new Uint8Array(512);
const GF_LOG = new Uint8Array(256);
{
  let x = 1;
  for (let i = 0; i < 255; i++) {
    GF_EXP[i] = x;
    GF_LOG[x] = i;
    x <<= 1;
    if (x & 0x100) x ^= 0x11d;
  }
  for (let i = 255; i < 512; i++) {
    GF_EXP[i] = GF_EXP[i - 255];
  }
}

function gfMul(a: number, b: number): number {
  if (a === 0 || b === 0) return 0;
  return GF_EXP[GF_LOG[a] + GF_LOG[b]];
}

function rsGeneratorPoly(degree: number): Uint8Array {
  let poly = new Uint8Array([1]);
  for (let i = 0; i < degree; i++) {
    const next = new Uint8Array(poly.length + 1);
    const factor = GF_EXP[i];
    for (let j = 0; j < poly.length; j++) {
      next[j] ^= poly[j];
      next[j + 1] ^= gfMul(poly[j], factor);
    }
    poly = next;
  }
  return poly;
}

function rsRemainder(data: Uint8Array, ecCount: number): Uint8Array {
  const gen = rsGeneratorPoly(ecCount);
  const res = new Uint8Array(data.length + ecCount);
  res.set(data);
  for (let i = 0; i < data.length; i++) {
    const factor = res[i];
    if (factor === 0) continue;
    for (let j = 0; j < gen.length; j++) {
      res[i + j] ^= gfMul(gen[j], factor);
    }
  }
  return res.slice(data.length);
}

function totalDataCodewords(spec: EcBlockSpec): number {
  return spec.groups.reduce(
    (sum, group) => sum + group.count * group.dataCodewords,
    0,
  );
}

function chooseVersion(byteLength: number): number {
  const totalBitsNeeded = 4 + 8 + byteLength * 8;
  for (let v = 1; v < VERSION_SPECS.length; v++) {
    if (totalDataCodewords(VERSION_SPECS[v]) * 8 >= totalBitsNeeded) {
      return v;
    }
  }
  throw new Error(
    `QR payload too long (${byteLength} bytes); max 152 bytes supported.`,
  );
}

function encodeDataCodewords(bytes: Uint8Array, version: number): Uint8Array {
  const spec = VERSION_SPECS[version];
  const capacity = totalDataCodewords(spec);
  const bits: number[] = [];
  const pushBits = (val: number, len: number) => {
    for (let i = len - 1; i >= 0; i--) bits.push((val >> i) & 1);
  };

  // Byte mode indicator (0100) + 8-bit character count (versions 1..9)
  pushBits(0b0100, 4);
  pushBits(bytes.length, 8);
  for (const byte of bytes) pushBits(byte, 8);

  const capacityBits = capacity * 8;
  const terminatorLen = Math.min(4, capacityBits - bits.length);
  pushBits(0, terminatorLen);
  while (bits.length % 8 !== 0) bits.push(0);

  const codewords = new Uint8Array(capacity);
  for (let i = 0; i < bits.length; i += 8) {
    let val = 0;
    for (let b = 0; b < 8; b++) val = (val << 1) | bits[i + b];
    codewords[i / 8] = val;
  }

  let padToggle = 0;
  for (let i = bits.length / 8; i < capacity; i++) {
    codewords[i] = padToggle === 0 ? 0xec : 0x11;
    padToggle ^= 1;
  }

  // Split into RS blocks and interleave data + EC codewords
  const dataBlocks: Uint8Array[] = [];
  const ecBlocks: Uint8Array[] = [];
  let offset = 0;
  for (const group of spec.groups) {
    for (let b = 0; b < group.count; b++) {
      const block = codewords.slice(offset, offset + group.dataCodewords);
      offset += group.dataCodewords;
      dataBlocks.push(block);
      ecBlocks.push(rsRemainder(block, spec.ecPerBlock));
    }
  }

  const final = new Uint8Array(spec.totalCodewords);
  let idx = 0;
  const maxDataLen = Math.max(...dataBlocks.map((b) => b.length));
  for (let i = 0; i < maxDataLen; i++) {
    for (const block of dataBlocks) {
      if (i < block.length) final[idx++] = block[i];
    }
  }
  for (let i = 0; i < spec.ecPerBlock; i++) {
    for (const ec of ecBlocks) {
      final[idx++] = ec[i];
    }
  }
  return final;
}

function formatBits(mask: number): number {
  // EC Level M = 00
  const data = mask & 0x7;
  let rem = data << 10;
  for (let i = 4; i >= 0; i--) {
    if ((rem >> (i + 10)) & 1) rem ^= 0x537 << i;
  }
  return ((data << 10) | rem) ^ 0x5412;
}

function versionBits(version: number): number {
  let rem = version << 12;
  for (let i = 5; i >= 0; i--) {
    if ((rem >> (i + 12)) & 1) rem ^= 0x1f25 << i;
  }
  return (version << 12) | rem;
}

const MASK_FNS: readonly ((r: number, c: number) => boolean)[] = [
  (r, c) => (r + c) % 2 === 0,
  (r) => r % 2 === 0,
  (_r, c) => c % 3 === 0,
  (r, c) => (r + c) % 3 === 0,
  (r, c) => (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0,
  (r, c) => ((r * c) % 2) + ((r * c) % 3) === 0,
  (r, c) => (((r * c) % 2) + ((r * c) % 3)) % 2 === 0,
  (r, c) => (((r + c) % 2) + ((r * c) % 3)) % 2 === 0,
];

function penaltyScore(grid: boolean[][]): number {
  const n = grid.length;
  let score = 0;

  // N1: 5+ same-color adjacent modules in row or column
  for (let r = 0; r < n; r++) {
    let rowRun = 1;
    let colRun = 1;
    for (let i = 1; i < n; i++) {
      if (grid[r][i] === grid[r][i - 1]) rowRun++;
      else {
        if (rowRun >= 5) score += rowRun - 2;
        rowRun = 1;
      }
      if (grid[i][r] === grid[i - 1][r]) colRun++;
      else {
        if (colRun >= 5) score += colRun - 2;
        colRun = 1;
      }
    }
    if (rowRun >= 5) score += rowRun - 2;
    if (colRun >= 5) score += colRun - 2;
  }

  // N2: 2x2 blocks of same color
  for (let r = 0; r < n - 1; r++) {
    for (let c = 0; c < n - 1; c++) {
      const v = grid[r][c];
      if (
        grid[r][c + 1] === v &&
        grid[r + 1][c] === v &&
        grid[r + 1][c + 1] === v
      ) {
        score += 3;
      }
    }
  }

  // N3: 1:1:3:1:1 finder-like ratio with 4-module white margin on either side
  const isPattern = (seq: boolean[], i: number) =>
    seq[i] &&
    !seq[i + 1] &&
    seq[i + 2] &&
    seq[i + 3] &&
    seq[i + 4] &&
    !seq[i + 5] &&
    seq[i + 6];
  const fourLight = (seq: boolean[], start: number) =>
    [0, 1, 2, 3].every((k) => !seq[start + k]);

  for (let r = 0; r < n; r++) {
    const row = grid[r];
    const col = grid.map((line) => line[r]);
    for (const seq of [row, col]) {
      for (let i = 0; i <= n - 11; i++) {
        if (
          (fourLight(seq, i) && isPattern(seq, i + 4)) ||
          (isPattern(seq, i) && fourLight(seq, i + 7))
        ) {
          score += 40;
        }
      }
    }
  }

  // N4: dark module proportion deviation from 50%
  let dark = 0;
  for (const row of grid) for (const cell of row) if (cell) dark++;
  const pct = (dark * 100) / (n * n);
  const k = Math.floor(Math.abs(pct - 50) / 5);
  score += k * 10;
  return score;
}

/** Encodes UTF-8 text into a boolean QR module matrix (true = dark module). */
export function encodeQrMatrix(text: string): boolean[][] {
  const bytes = new TextEncoder().encode(text);
  const version = chooseVersion(bytes.length);
  const spec = VERSION_SPECS[version];
  const size = 17 + version * 4;
  const codewords = encodeDataCodewords(bytes, version);

  const base = Array.from({ length: size }, () =>
    Array<boolean>(size).fill(false),
  );
  const isFn = Array.from({ length: size }, () =>
    Array<boolean>(size).fill(false),
  );

  const setFn = (r: number, c: number, dark: boolean) => {
    base[r][c] = dark;
    isFn[r][c] = true;
  };

  // Finder patterns + 1-module light separators
  const drawFinder = (top: number, left: number) => {
    for (let dr = -1; dr <= 7; dr++) {
      for (let dc = -1; dc <= 7; dc++) {
        const r = top + dr;
        const c = left + dc;
        if (r < 0 || r >= size || c < 0 || c >= size) continue;
        const inOuter =
          dr >= 0 &&
          dr <= 6 &&
          dc >= 0 &&
          dc <= 6 &&
          (dr === 0 || dr === 6 || dc === 0 || dc === 6);
        const inInner = dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4;
        setFn(r, c, inOuter || inInner);
      }
    }
  };
  drawFinder(0, 0);
  drawFinder(0, size - 7);
  drawFinder(size - 7, 0);

  // Timing patterns
  for (let i = 8; i < size - 8; i++) {
    setFn(6, i, i % 2 === 0);
    setFn(i, 6, i % 2 === 0);
  }

  // Alignment patterns
  for (const ar of spec.alignment) {
    for (const ac of spec.alignment) {
      const overlapsFinder =
        (ar <= 8 && ac <= 8) ||
        (ar <= 8 && ac >= size - 8) ||
        (ar >= size - 8 && ac <= 8);
      if (overlapsFinder) continue;
      for (let dr = -2; dr <= 2; dr++) {
        for (let dc = -2; dc <= 2; dc++) {
          const dark =
            Math.max(Math.abs(dr), Math.abs(dc)) === 2 ||
            (dr === 0 && dc === 0);
          setFn(ar + dr, ac + dc, dark);
        }
      }
    }
  }

  // Reserve format info + dark module
  for (let i = 0; i <= 8; i++) {
    if (i !== 6) {
      isFn[8][i] = true;
      isFn[i][8] = true;
    }
  }
  for (let i = size - 8; i < size; i++) isFn[8][i] = true;
  for (let i = size - 7; i < size; i++) isFn[i][8] = true;
  setFn(size - 8, 8, true);

  // Version info for V7+
  if (version >= 7) {
    const vBits = versionBits(version);
    for (let i = 0; i < 18; i++) {
      const bit = Boolean((vBits >> i) & 1);
      const a = Math.floor(i / 3);
      const b = size - 11 + (i % 3);
      setFn(a, b, bit);
      setFn(b, a, bit);
    }
  }

  // Place data bits in zig-zag columns
  let bitIdx = 0;
  const totalBits = codewords.length * 8;
  let dir = -1;
  for (let right = size - 1; right > 0; right -= 2) {
    if (right === 6) right--;
    for (let step = 0; step < size; step++) {
      const r = dir === -1 ? size - 1 - step : step;
      for (let dx = 0; dx < 2; dx++) {
        const c = right - dx;
        if (isFn[r][c]) continue;
        const bit =
          bitIdx < totalBits
            ? Boolean((codewords[bitIdx >> 3] >> (7 - (bitIdx & 7))) & 1)
            : false;
        base[r][c] = bit;
        bitIdx++;
      }
    }
    dir *= -1;
  }

  const writeFormat = (grid: boolean[][], mask: number) => {
    const fBits = formatBits(mask);
    for (let i = 0; i <= 5; i++) {
      const b = Boolean((fBits >> (14 - i)) & 1);
      grid[8][i] = b;
      grid[i][8] = Boolean((fBits >> i) & 1);
    }
    grid[8][7] = Boolean((fBits >> 8) & 1);
    grid[8][8] = Boolean((fBits >> 7) & 1);
    grid[7][8] = Boolean((fBits >> 6) & 1);

    for (let i = 0; i < 7; i++) {
      grid[size - 1 - i][8] = Boolean((fBits >> (14 - i)) & 1);
    }
    for (let i = 0; i < 8; i++) {
      grid[8][size - 8 + i] = Boolean((fBits >> (7 - i)) & 1);
    }
  };

  let bestGrid = base;
  let bestScore = Number.POSITIVE_INFINITY;
  for (let mask = 0; mask < MASK_FNS.length; mask++) {
    const fn = MASK_FNS[mask];
    const candidate = base.map((row, r) =>
      row.map((cell, c) => (isFn[r][c] ? cell : fn(r, c) ? !cell : cell)),
    );
    writeFormat(candidate, mask);
    const score = penaltyScore(candidate);
    if (score < bestScore) {
      bestScore = score;
      bestGrid = candidate;
    }
  }

  return bestGrid;
}

/** Converts a QR boolean matrix into an SVG `<path>` string with a quiet zone. */
export function qrSvgPath(
  matrix: boolean[][],
  quietZone = 2,
): {
  viewBox: string;
  path: string;
  size: number;
} {
  const n = matrix.length;
  const total = n + quietZone * 2;
  const parts: string[] = [];
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      if (matrix[r][c]) {
        parts.push(`M${c + quietZone},${r + quietZone}h1v1h-1z`);
      }
    }
  }
  return {
    viewBox: `0 0 ${total} ${total}`,
    path: parts.join(""),
    size: total,
  };
}
