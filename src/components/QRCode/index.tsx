import { forwardRef, useMemo, type SVGAttributes } from 'react';
import { cn } from '@/utils';

/* Compact pure-TS ISO/IEC 18004 QR Code encoder (Byte mode, ECC Level L, Versions 1–4). */
const EXP = new Uint8Array(512);
const LOG = new Uint8Array(256);
(() => {
  let x = 1;
  for (let i = 0; i < 255; i += 1) {
    EXP[i] = x;
    LOG[x] = i;
    x <<= 1;
    if (x & 0x100) x ^= 0x11d;
  }
  for (let i = 255; i < 512; i += 1) EXP[i] = EXP[i - 255];
})();

function rsPoly(ecCount: number): number[] {
  let poly = [1];
  for (let i = 0; i < ecCount; i += 1) {
    const next = new Array<number>(poly.length + 1).fill(0);
    for (let j = 0; j < poly.length; j += 1) {
      next[j] ^= poly[j];
      next[j + 1] ^= poly[j] ? EXP[LOG[poly[j]] + i] : 0;
    }
    poly = next;
  }
  return poly;
}

function rsRemainder(data: number[], ecCount: number): number[] {
  const gen = rsPoly(ecCount);
  const res = new Array<number>(ecCount).fill(0);
  for (const byte of data) {
    const factor = byte ^ res.shift()!;
    res.push(0);
    if (factor !== 0) {
      for (let i = 0; i < ecCount; i += 1) {
        res[i] ^= gen[i + 1] ? EXP[LOG[gen[i + 1]] + LOG[factor]] : 0;
      }
    }
  }
  return res;
}

// Version 1..4 ECC-L specs: [dataCodewords, ecCodewords, size, alignmentCenters]
const VERSIONS = [
  { version: 1, dataBytes: 19, ecBytes: 7, size: 21, align: [] as number[] },
  { version: 2, dataBytes: 34, ecBytes: 10, size: 25, align: [6, 18] },
  { version: 3, dataBytes: 55, ecBytes: 15, size: 29, align: [6, 22] },
  { version: 4, dataBytes: 80, ecBytes: 20, size: 33, align: [6, 26] },
];

// Format info (ECC-L = 01, Mask 0 = 000 -> 15-bit BCH + XOR 0x5412)
const FORMAT_BITS_L_MASK0 = 0x77c4;

function encodeQR(text: string): boolean[][] {
  const bytes = Array.from(new TextEncoder().encode(text));
  const spec =
    VERSIONS.find((v) => bytes.length <= v.dataBytes - 2) ??
    VERSIONS[VERSIONS.length - 1];
  const payload = bytes.slice(0, spec.dataBytes - 2);

  // Bit stream: mode 0100 (Byte), 8-bit length, payload, terminator, pad bytes
  const bits: number[] = [];
  const push = (val: number, len: number) => {
    for (let i = len - 1; i >= 0; i -= 1) bits.push((val >> i) & 1);
  };
  push(0b0100, 4);
  push(payload.length, 8);
  payload.forEach((b) => push(b, 8));
  for (let i = 0; i < 4 && bits.length < spec.dataBytes * 8; i += 1)
    bits.push(0);
  while (bits.length % 8 !== 0) bits.push(0);

  const data: number[] = [];
  for (let i = 0; i < bits.length; i += 8) {
    let byte = 0;
    for (let j = 0; j < 8; j += 1) byte = (byte << 1) | bits[i + j];
    data.push(byte);
  }
  const pads = [0xec, 0x11];
  let padIdx = 0;
  while (data.length < spec.dataBytes) {
    data.push(pads[padIdx % 2]);
    padIdx += 1;
  }

  const ec = rsRemainder(data, spec.ecBytes);
  const codewords = [...data, ...ec];
  const n = spec.size;
  const grid: Array<Array<boolean | null>> = Array.from({ length: n }, () =>
    Array<boolean | null>(n).fill(null)
  );

  const placeFinder = (r0: number, c0: number) => {
    for (let r = -1; r <= 7; r += 1) {
      for (let c = -1; c <= 7; c += 1) {
        const rr = r0 + r;
        const cc = c0 + c;
        if (rr < 0 || rr >= n || cc < 0 || cc >= n) continue;
        const inOuter = r >= 0 && r <= 6 && c >= 0 && c <= 6;
        const dark =
          inOuter &&
          (r === 0 ||
            r === 6 ||
            c === 0 ||
            c === 6 ||
            (r >= 2 && r <= 4 && c >= 2 && c <= 4));
        grid[rr][cc] = dark;
      }
    }
  };

  placeFinder(0, 0);
  placeFinder(0, n - 7);
  placeFinder(n - 7, 0);

  // Alignment patterns (skipping overlaps with finders)
  for (const ar of spec.align) {
    for (const ac of spec.align) {
      if (grid[ar][ac] !== null) continue;
      for (let r = -2; r <= 2; r += 1) {
        for (let c = -2; c <= 2; c += 1) {
          const dark =
            Math.max(Math.abs(r), Math.abs(c)) === 2 || (r === 0 && c === 0);
          grid[ar + r][ac + c] = dark;
        }
      }
    }
  }

  // Timing patterns
  for (let i = 8; i < n - 8; i += 1) {
    if (grid[6][i] === null) grid[6][i] = i % 2 === 0;
    if (grid[i][6] === null) grid[i][6] = i % 2 === 0;
  }

  // Dark module
  grid[4 * spec.version + 9][8] = true;

  // Reserve format info cells
  for (let i = 0; i < 9; i += 1) {
    if (grid[8][i] === null) grid[8][i] = false;
    if (grid[i][8] === null) grid[i][8] = false;
  }
  for (let i = 0; i < 8; i += 1) {
    if (grid[8][n - 1 - i] === null) grid[8][n - 1 - i] = false;
    if (grid[n - 1 - i][8] === null) grid[n - 1 - i][8] = false;
  }

  // Zigzag place data + ECC bits with Mask 0 ((r + c) % 2 === 0)
  const stream: number[] = [];
  codewords.forEach((cw) => {
    for (let b = 7; b >= 0; b -= 1) stream.push((cw >> b) & 1);
  });

  let bitIdx = 0;
  let upward = true;
  for (let col = n - 1; col >= 1; col -= 2) {
    if (col === 6) col = 5;
    for (let step = 0; step < n; step += 1) {
      const row = upward ? n - 1 - step : step;
      for (let dc = 0; dc < 2; dc += 1) {
        const c = col - dc;
        if (grid[row][c] !== null) continue;
        const raw = bitIdx < stream.length ? stream[bitIdx] : 0;
        bitIdx += 1;
        const masked = (row + c) % 2 === 0 ? raw ^ 1 : raw;
        grid[row][c] = masked === 1;
      }
    }
    upward = !upward;
  }

  // Write format info bits (ECC-L, Mask 0)
  for (let i = 0; i < 15; i += 1) {
    const bit = ((FORMAT_BITS_L_MASK0 >> i) & 1) === 1;
    if (i < 6) grid[i][8] = bit;
    else if (i < 8) grid[i + 1][8] = bit;
    else grid[n - 15 + i][8] = bit;

    if (i < 8) grid[8][n - i - 1] = bit;
    else if (i < 9) grid[8][15 - i] = bit;
    else grid[8][15 - i - 1] = bit;
  }

  return grid.map((row) => row.map(Boolean));
}

interface QRCodeProps extends Omit<SVGAttributes<SVGSVGElement>, 'value'> {
  /** Text or URL encoded into the scannable QR code (supports up to 78 UTF-8 bytes). */
  value: string;
  /** Rendered width and height in pixels. @default 148 */
  size?: number;
  /** Foreground module color. @default '#1d1d1f' */
  fgColor?: string;
  /** Background fill color. @default '#ffffff' */
  bgColor?: string;
  /** Quiet zone border measured in modules. @default 2 */
  quietZone?: number;
  /** Accessible title for screen readers. */
  title?: string;
}

const QRCode = forwardRef<SVGSVGElement, QRCodeProps>(
  (
    {
      className,
      value,
      size = 148,
      fgColor = '#1d1d1f',
      bgColor = '#ffffff',
      quietZone = 2,
      title,
      ...rest
    },
    ref
  ) => {
    const matrix = useMemo(() => encodeQR(value || ' '), [value]);
    const total = matrix.length + quietZone * 2;
    const pathD = useMemo(() => {
      const parts: string[] = [];
      matrix.forEach((row, r) => {
        row.forEach((cell, c) => {
          if (cell) parts.push(`M${c + quietZone},${r + quietZone}h1v1h-1z`);
        });
      });
      return parts.join('');
    }, [matrix, quietZone]);

    return (
      <svg
        ref={ref}
        role="img"
        aria-label={title ?? `QR code for ${value}`}
        width={size}
        height={size}
        viewBox={`0 0 ${total} ${total}`}
        shapeRendering="crispEdges"
        className={cn(
          'win-ui',
          'border-border/70 inline-block rounded-win-md border shadow-win-xs',
          className
        )}
        {...rest}
      >
        {title ? <title>{title}</title> : null}
        <rect width={total} height={total} fill={bgColor} />
        <path d={pathD} fill={fgColor} />
      </svg>
    );
  }
);

QRCode.displayName = 'QRCode';

export { QRCode };
export type { QRCodeProps };
