"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";
import type { BookableSportId } from "@/data/units";
import { slotMinutes } from "@/features/booking/rules";
import { addBlock, removeBlock } from "@/features/staff/admin-actions";

const quickReasons = [
  "Maintenance",
  "Private event",
  "Coach session",
  "Weather",
];

/** Lets an admin take a single free slot off sale directly from the schedule drawer. */
export function SlotBlockForm({
  sport,
  unitId,
  date,
  start,
  onBlocked,
}: {
  sport: BookableSportId;
  unitId: string;
  date: string;
  start: number;
  onBlocked: (reason: string) => void;
}) {
  const [reason, setReason] = useState("");
  const [error, setError] = useState<string>();
  const [saving, setSaving] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const clean = reason.trim();
    if (clean.length < 2) {
      setError("Say why (at least 2 characters).");
      return;
    }
    setSaving(true);
    setError(undefined);
    const result = await addBlock({
      sport,
      unitId,
      date,
      from: start,
      to: start + slotMinutes(sport),
      reason: clean,
    });
    setSaving(false);
    if ("error" in result) {
      setError(result.error);
    } else {
      onBlocked(clean);
    }
  };

  return (
    <form onSubmit={submit} noValidate className="space-y-3">
      <div>
        <p className="mb-2 text-xs font-semibold text-admin-muted">
          Quick reason
        </p>
        <div className="flex flex-wrap gap-1.5">
          {quickReasons.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => {
                setReason(item);
                setError(undefined);
              }}
              className="rounded-md border border-admin-line bg-admin-surface px-2.5 py-1 text-xs font-medium text-admin-ink transition hover:border-admin-brand hover:bg-admin-surface-2"
            >
              {item}
            </button>
          ))}
        </div>
      </div>

      <label className="block text-sm font-semibold">
        Reason, admin only
        <input
          type="text"
          value={reason}
          maxLength={100}
          onChange={(e) => {
            setReason(e.target.value);
            if (error) setError(undefined);
          }}
          placeholder="e.g. Turf maintenance or tournament hold"
          className="mt-1 h-10 w-full rounded-sm border border-admin-line bg-admin-surface px-3 text-sm text-admin-ink"
        />
      </label>

      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}

      <Button
        type="submit"
        variant="destructive"
        size="lg"
        disabled={saving}
        className="w-full"
      >
        {saving ? "Blocking…" : "Block this slot"}
      </Button>
    </form>
  );
}

/** Lets an admin reopen a blocked slot directly from the schedule drawer. */
export function UnblockSlotButton({
  blockId,
  onUnblocked,
}: {
  blockId: string;
  onUnblocked: () => void;
}) {
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string>();

  const handleClick = async () => {
    setSaving(true);
    setError(undefined);
    const result = await removeBlock({ id: blockId });
    setSaving(false);
    if ("error" in result) {
      setError(result.error);
    } else {
      onUnblocked();
    }
  };

  return (
    <div className="mt-3 space-y-2">
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
      <Button
        type="button"
        variant="outline"
        size="sm"
        disabled={saving}
        onClick={handleClick}
      >
        {saving ? "Unblocking…" : "Unblock slot"}
      </Button>
    </div>
  );
}
