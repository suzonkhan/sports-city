import { useMemo } from "react";

import { encodeQrMatrix, qrSvgPath } from "@/lib/qr";
import { cn } from "@/lib/utils";

/**
 * Crisp SVG QR code rendered in a high-contrast quiet-zone frame using design
 * tokens (always dark modules on light paper so optical scanners read cleanly
 * in both light and dark themes).
 */
export function QrCode({
  value,
  label,
  size = 88,
  className,
}: {
  value: string;
  label: string;
  size?: number;
  className?: string;
}) {
  const { viewBox, path } = useMemo(() => {
    const matrix = encodeQrMatrix(value);
    return qrSvgPath(matrix, 2);
  }, [value]);

  return (
    <div
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-lg border bg-stage-foreground p-1.5 text-stage-deep",
        className,
      )}
    >
      <svg
        role="img"
        aria-label={label}
        width={size}
        height={size}
        viewBox={viewBox}
        shapeRendering="crispEdges"
        className="block"
      >
        <rect width="100%" height="100%" fill="currentColor" fillOpacity="0" />
        <path d={path} fill="currentColor" />
      </svg>
    </div>
  );
}
