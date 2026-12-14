import { describe, expect, it } from "vitest";

import {
  MAX_PICKS,
  parsePicks,
  pickKey,
  togglePick,
  type Pick,
} from "@/features/booking/basket";

const isStadium = (id: string) => id === "cricket-field-1";
const net = (date: string, start = 600): Pick => ({
  unitId: "cricket-in-1",
  date,
  start,
});

describe("day basket", () => {
  it("parses good entries, drops bad ones and keeps several slots a day", () => {
    const picks = parsePicks([
      "cricket-in-1~2026-12-15~600",
      "bad",
      "x~2026-12-16~9999",
      "<script>~2026-12-17~60",
      "cricket-in-1~2026-12-15~660",
      "cricket-in-1~2026-12-15~600",
    ]);
    expect(picks.map(pickKey)).toEqual([
      "cricket-in-1~2026-12-15~600",
      "cricket-in-1~2026-12-15~660",
    ]);
  });

  it("keeps at most twelve slots, in date and time order", () => {
    const raw = Array.from(
      { length: 20 },
      (_, i) => `futsal-main-1~2026-12-${10 + (i % 5)}~${480 + i * 10}`,
    );
    const picks = parsePicks(raw);
    expect(picks).toHaveLength(MAX_PICKS);
    const keys = picks.map(
      (p) => `${p.date}-${String(p.start).padStart(4, "0")}`,
    );
    expect(keys).toEqual([...keys].sort());
  });

  it("adds several slots on one day and toggles them off", () => {
    let { picks } = togglePick([], net("2026-12-15", 600), { isStadium });
    ({ picks } = togglePick(picks, net("2026-12-15", 660), { isStadium }));
    ({ picks } = togglePick(picks, net("2026-12-16"), { isStadium }));
    expect(picks.map((p) => p.start)).toEqual([600, 660, 600]);
    ({ picks } = togglePick(picks, net("2026-12-15", 600), { isStadium }));
    expect(picks).toHaveLength(2);
  });

  it("refuses a thirteenth slot, and a seventh stadium session", () => {
    let picks: Pick[] = [];
    for (let i = 0; i < 12; i++) {
      ({ picks } = togglePick(picks, net("2026-12-10", 480 + i * 60), {
        isStadium,
      }));
    }
    const result = togglePick(picks, net("2026-12-11"), { isStadium });
    expect(result.picks).toHaveLength(12);
    expect(result.note).toMatch(/up to 12/);

    let sessions: Pick[] = [];
    for (let d = 10; d < 16; d++) {
      ({ picks: sessions } = togglePick(
        sessions,
        { unitId: "cricket-field-1", date: `2026-12-${d}`, start: 540 },
        { isStadium },
      ));
    }
    const seventh = togglePick(
      sessions,
      { unitId: "cricket-field-1", date: "2026-12-20", start: 540 },
      { isStadium },
    );
    expect(seventh.picks).toHaveLength(6);
    expect(seventh.note).toMatch(/up to 6/);
  });

  it("does not mix the stadium with nets", () => {
    const { picks } = togglePick(
      [net("2026-12-15")],
      {
        unitId: "cricket-field-1",
        date: "2026-12-16",
        start: 540,
      },
      { isStadium },
    );
    expect(picks.map((p) => p.unitId)).toEqual(["cricket-field-1"]);
  });

  it("keeps one choice when moving a booking", () => {
    const { picks } = togglePick([net("2026-12-15")], net("2026-12-16"), {
      isStadium,
      single: true,
    });
    expect(picks).toHaveLength(1);
    expect(picks[0].date).toBe("2026-12-16");
  });
});
