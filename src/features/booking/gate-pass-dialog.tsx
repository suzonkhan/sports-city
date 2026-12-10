"use client";

import {
  Check,
  Copy,
  Download,
  MapPin,
  Printer,
  ShieldCheck,
  X,
} from "lucide-react";
import { Dialog } from "radix-ui";
import { useState } from "react";

import { QrCode } from "@/components/shared/qr-code";
import { Button } from "@/components/ui/button";
import { siteConfig } from "@/config/site";
import type { MemberBookingView } from "@/features/booking/member-types";
import { formatBdt } from "@/lib/format";
import { encodeQrMatrix, qrSvgPath } from "@/lib/qr";
import { cn } from "@/lib/utils";

function passStatus(booking: MemberBookingView) {
  if (booking.cancelled) {
    return {
      label: "VOID · CANCELLED",
      badgeClass: "bg-status-cancelled-bg text-status-cancelled",
      note: "This pass has been voided following cancellation.",
    };
  }
  if (booking.isPast) {
    return {
      label: "COMPLETED SESSION",
      badgeClass: "bg-muted text-muted-foreground",
      note: "Verified session record for your ABG play archive.",
    };
  }
  return {
    label: "VALID GATE PASS",
    badgeClass: "bg-status-paid-bg text-status-paid",
    note: "Present this QR code at court reception 10 minutes before slot start.",
  };
}

export function GatePassDialog({
  booking,
  open,
  onOpenChange,
}: {
  booking: MemberBookingView | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const [copied, setCopied] = useState(false);

  if (!booking) return null;
  const status = passStatus(booking);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(booking.reference);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard may be unavailable in restricted contexts.
    }
  };

  const handleDownloadSvg = () => {
    const matrix = encodeQrMatrix(booking.qrPayload);
    const { viewBox, path } = qrSvgPath(matrix, 4);
    const styles = getComputedStyle(document.documentElement);
    const bg = styles.getPropertyValue("--stage-foreground").trim() || "white";
    const fg = styles.getPropertyValue("--stage-deep").trim() || "black";
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}" width="512" height="512" shape-rendering="crispEdges"><rect width="100%" height="100%" fill="${bg}"/><path d="${path}" fill="${fg}"/></svg>`;
    const blob = new Blob([svg], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `abg-gate-pass-${booking.reference}.svg`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const extras: string[] = [];
  if (booking.rackets > 0) {
    extras.push(
      `${booking.rackets} ${booking.rackets === 1 ? "racket" : "rackets"}`,
    );
  }
  extras.push(...booking.addOnNames);

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-stage-deep/80 backdrop-blur-sm" />
        <Dialog.Content className="fixed top-1/2 left-1/2 z-50 max-h-[92dvh] w-[calc(100%-2rem)] max-w-lg -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-2xl border bg-card text-card-foreground shadow-2xl focus:outline-none">
          {/* Dark stage pass header */}
          <div className="on-stage relative bg-stage-deep px-6 py-5 text-stage-foreground">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="flex items-center gap-1.5 text-xs font-semibold tracking-[0.18em] text-stage-muted-foreground uppercase">
                  <ShieldCheck aria-hidden="true" className="size-3.5" />
                  ABG Sports City · Gate Pass
                </p>
                <Dialog.Title className="mt-1.5 font-heading text-2xl font-extrabold tracking-tight">
                  {booking.sportName} · {booking.unitName}
                </Dialog.Title>
                <Dialog.Description className="mt-1 text-sm text-stage-muted-foreground">
                  {booking.dateLabel} · {booking.slotLabel}
                </Dialog.Description>
              </div>
              <Dialog.Close asChild>
                <button
                  type="button"
                  aria-label="Close Gate Pass"
                  className="inline-flex size-9 items-center justify-center rounded-full border border-stage-foreground/20 text-stage-foreground transition-colors hover:bg-stage-foreground/10"
                >
                  <X aria-hidden="true" className="size-4" />
                </button>
              </Dialog.Close>
            </div>
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <span
                className={cn(
                  "rounded-full px-3 py-1 text-xs font-bold tracking-wider uppercase",
                  status.badgeClass,
                )}
              >
                {status.label}
              </span>
              <span className="rounded-full bg-stage px-3 py-1 font-mono text-xs font-semibold text-stage-foreground">
                {booking.reference}
              </span>
              <span className="rounded-full bg-stage px-3 py-1 text-xs font-medium text-stage-muted-foreground">
                {booking.durationMinutes} min slot
              </span>
            </div>
          </div>

          {/* Perforated ticket body */}
          <div className="space-y-5 p-6">
            <div className="flex flex-col items-center rounded-xl border border-dashed bg-muted/40 p-5 text-center">
              <QrCode
                value={booking.qrPayload}
                label={`Verification QR code for booking ${booking.reference}`}
                size={184}
                className={cn(booking.cancelled && "opacity-55")}
              />
              <div className="mt-3 space-y-1">
                <p className="text-xs font-semibold tracking-[0.16em] text-muted-foreground uppercase">
                  Gate Verification Code
                </p>
                <p className="font-mono text-base font-bold tracking-widest">
                  #{booking.verificationToken}
                </p>
                <p className="text-xs text-muted-foreground">{status.note}</p>
              </div>
            </div>

            <dl className="grid grid-cols-2 gap-x-4 gap-y-3 rounded-xl border bg-background p-4 text-sm">
              <div>
                <dt className="text-xs text-muted-foreground">Member</dt>
                <dd className="font-semibold">{booking.customerName}</dd>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground">Mobile</dt>
                <dd className="font-mono font-semibold">
                  {booking.customerPhone}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground">Channel</dt>
                <dd className="font-semibold">
                  {booking.takenByName
                    ? `Walk-in (${booking.takenByName})`
                    : "Online booking"}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground">
                  {booking.cancelled ? "Paid / Refund" : "Total paid"}
                </dt>
                <dd className="font-semibold tabular-nums">
                  {formatBdt(booking.total)}
                  {booking.cancelled && booking.cancelled.refund > 0
                    ? ` (Refund ${formatBdt(booking.cancelled.refund)})`
                    : ""}
                </dd>
              </div>
              {extras.length > 0 && (
                <div className="col-span-2 border-t pt-2.5">
                  <dt className="text-xs text-muted-foreground">
                    Reserved gear &amp; add-ons
                  </dt>
                  <dd className="mt-0.5 font-medium">{extras.join(" · ")}</dd>
                </div>
              )}
            </dl>

            <p className="flex items-start gap-2 text-xs text-muted-foreground">
              <MapPin aria-hidden="true" className="mt-0.5 size-3.5 shrink-0" />
              <span>
                {siteConfig.address} · Concierge {siteConfig.phoneDisplay}
              </span>
            </p>

            <div className="flex flex-wrap gap-2 border-t pt-4">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleCopy}
                className="flex-1"
              >
                {copied ? (
                  <>
                    <Check aria-hidden="true" className="size-4" />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy aria-hidden="true" className="size-4" />
                    Copy reference
                  </>
                )}
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleDownloadSvg}
                className="flex-1"
              >
                <Download aria-hidden="true" className="size-4" />
                Save QR
              </Button>
              <Button
                type="button"
                size="sm"
                onClick={() => window.print()}
                className="flex-1"
              >
                <Printer aria-hidden="true" className="size-4" />
                Print pass
              </Button>
            </div>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
