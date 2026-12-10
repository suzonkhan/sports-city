"use client";

import { Check, ChevronsUpDown, X } from "lucide-react";
import { useId, useRef, useState } from "react";

import { assignBallBoy } from "@/features/staff/actions";
import { cn } from "@/lib/utils";

type Option = { id: string; name: string };

/** Searchable ball boy list. An admin picks one to staff a booked slot. */
export function BallBoyPicker({
  slot,
  options,
  assignedId,
  disabled,
  onChanged,
}: {
  slot: { unitId: string; date: string; start: number };
  options: Option[];
  assignedId?: string;
  /** True once the slot has finished. */
  disabled?: boolean;
  onChanged: (message: string) => void;
}) {
  const [current, setCurrent] = useState(assignedId ?? "");
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string>();
  const inputRef = useRef<HTMLInputElement>(null);
  const listId = useId();

  const chosen = options.find((item) => item.id === current);
  const shown = options.filter((item) =>
    item.name.toLowerCase().includes(query.trim().toLowerCase()),
  );

  const save = async (ballBoyId: string) => {
    setSaving(true);
    setError(undefined);
    const result = await assignBallBoy({ ...slot, ballBoyId });
    setSaving(false);
    if ("error" in result) {
      setError(result.error);
      return;
    }
    setCurrent(ballBoyId);
    setQuery("");
    setOpen(false);
    const name = options.find((item) => item.id === ballBoyId)?.name;
    onChanged(name ? `${name} assigned.` : "Ball boy removed.");
  };

  const onKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setOpen(true);
      setActive((index) => Math.max(0, Math.min(index + 1, shown.length - 1)));
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActive((index) => Math.max(index - 1, 0));
    } else if (event.key === "Enter" && open && shown[active]) {
      event.preventDefault();
      void save(shown[active].id);
    } else if (event.key === "Escape" && open) {
      // Close the list only, not the drawer.
      event.stopPropagation();
      event.nativeEvent.stopImmediatePropagation();
      setOpen(false);
    }
  };

  return (
    <div className="space-y-1.5">
      <label
        htmlFor={`${listId}-input`}
        className="block text-sm font-semibold"
      >
        Ball boy
      </label>
      <div className="relative">
        <input
          ref={inputRef}
          id={`${listId}-input`}
          role="combobox"
          aria-expanded={open}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={
            open && shown[active] ? `${listId}-${shown[active].id}` : undefined
          }
          autoComplete="off"
          disabled={disabled || saving}
          value={open ? query : (chosen?.name ?? "")}
          placeholder={disabled ? "Not available" : "Search ball boy"}
          onFocus={() => setOpen(true)}
          onClick={() => {
            if (!disabled && !saving) setOpen(true);
          }}
          onBlur={() => setOpen(false)}
          onChange={(event) => {
            setQuery(event.target.value);
            setActive(0);
            setOpen(true);
          }}
          onKeyDown={onKeyDown}
          className="h-10 w-full rounded-sm border border-admin-line bg-admin-surface px-3 pr-16 text-sm text-admin-ink disabled:opacity-60"
        />
        <span className="pointer-events-none absolute inset-y-0 right-2 flex items-center gap-1">
          {chosen && !disabled && (
            <button
              type="button"
              aria-label="Remove ball boy"
              disabled={saving}
              onClick={() => void save("")}
              className="pointer-events-auto grid size-6 place-items-center rounded-md text-admin-muted hover:bg-admin-surface-2 hover:text-admin-ink"
            >
              <X size={14} aria-hidden="true" />
            </button>
          )}
          <ChevronsUpDown
            size={14}
            aria-hidden="true"
            className="text-admin-muted"
          />
        </span>
        {open && (
          <ul
            id={listId}
            role="listbox"
            aria-label="Ball boys"
            className="scroll-thin absolute z-10 mt-1 max-h-52 w-full overflow-auto rounded-xl border border-admin-line bg-admin-surface p-1 shadow-admin-pop"
          >
            {shown.length === 0 && (
              <li
                role="option"
                aria-disabled="true"
                aria-selected={false}
                className="px-2.5 py-2 text-sm text-admin-muted"
              >
                No ball boy found.
              </li>
            )}
            {shown.map((item, index) => (
              <li
                key={item.id}
                id={`${listId}-${item.id}`}
                role="option"
                aria-selected={item.id === current}
                // Mouse down, so the input does not lose focus first.
                onMouseDown={(event) => {
                  event.preventDefault();
                  void save(item.id);
                }}
                onMouseEnter={() => setActive(index)}
                className={cn(
                  "flex cursor-pointer items-center justify-between rounded-lg px-2.5 py-2 text-sm",
                  index === active && "bg-admin-surface-2",
                )}
              >
                <span>{item.name}</span>
                {item.id === current && <Check size={14} aria-hidden="true" />}
              </li>
            ))}
          </ul>
        )}
      </div>
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}
