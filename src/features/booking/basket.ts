/**
 * The slots a customer has chosen so far, on one day or several, kept in the
 * page address so they survive switching the calendar day.
 */
export type Pick = { unitId: string; date: string; start: number };

export const MAX_PICKS = 12;
/** Stadium sessions are limited by their payment plan. */
export const MAX_STADIUM_PICKS = 6;
export const PICK_PARAM = "pick";

const shape = /^([a-z0-9-]{1,40})~(\d{4}-\d{2}-\d{2})~(\d{1,4})$/;

export const sortPicks = (picks: Pick[]) =>
  [...picks].sort((a, b) => a.date.localeCompare(b.date) || a.start - b.start);

export const pickKey = (pick: Pick) =>
  `${pick.unitId}~${pick.date}~${pick.start}`;

/** Reads the `pick` parameter. Bad entries are dropped, not trusted. */
export function parsePicks(raw?: string | string[]): Pick[] {
  const list = Array.isArray(raw) ? raw : raw ? [raw] : [];
  const byKey = new Map<string, Pick>();
  for (const entry of list) {
    const match = shape.exec(entry);
    if (!match) continue;
    const start = Number(match[3]);
    if (start > 1439) continue;
    const pick = { unitId: match[1], date: match[2], start };
    byKey.set(pickKey(pick), pick);
  }
  return sortPicks([...byKey.values()]).slice(0, MAX_PICKS);
}

/**
 * Adds a slot, or removes it if it is already chosen. A day can hold several
 * slots. Stadium sessions and nets are not mixed, and `single` (moving a
 * booking) keeps only the latest choice.
 */
export function togglePick(
  picks: Pick[],
  pick: Pick,
  options: { single?: boolean; isStadium: (unitId: string) => boolean },
): { picks: Pick[]; note?: string } {
  const has = picks.some((item) => pickKey(item) === pickKey(pick));
  if (has) return { picks: picks.filter((i) => pickKey(i) !== pickKey(pick)) };
  if (options.single) return { picks: [pick] };

  let kept = picks;
  let note: string | undefined;
  if (
    kept.some(
      (i) => options.isStadium(i.unitId) !== options.isStadium(pick.unitId),
    )
  ) {
    kept = [];
    note =
      "Stadium sessions and nets are booked separately, so your earlier days were cleared.";
  }
  const limit = options.isStadium(pick.unitId) ? MAX_STADIUM_PICKS : MAX_PICKS;
  if (kept.length >= limit) {
    return { picks, note: `You can book up to ${limit} slots at once.` };
  }
  return { picks: sortPicks([...kept, pick]), note };
}

/** The booking page address with these days chosen. */
export function pickHref(
  base: string,
  query: Record<string, string>,
  picks: Pick[],
) {
  const params = new URLSearchParams(query);
  for (const pick of picks) params.append(PICK_PARAM, pickKey(pick));
  return `${base}?${params}`;
}
