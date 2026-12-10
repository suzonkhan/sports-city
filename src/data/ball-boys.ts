/** Invented ball boys for the prototype. Names are not real people. */
export type BallBoy = { id: string; name: string; active: boolean };

export const seedBallBoys: BallBoy[] = [
  { id: "bb-1", name: "Ball boy Arif", active: true },
  { id: "bb-2", name: "Ball boy Babul", active: true },
  { id: "bb-3", name: "Ball boy Chanchal", active: true },
  { id: "bb-4", name: "Ball boy Dipu", active: true },
  { id: "bb-5", name: "Ball boy Emon", active: true },
  { id: "bb-6", name: "Ball boy Faruk", active: true },
  { id: "bb-7", name: "Ball boy Gias", active: true },
  { id: "bb-8", name: "Ball boy Habib", active: true },
];

/** Key of one slot, as used by the ball boy assignments. */
export const slotKey = (slot: {
  unitId: string;
  date: string;
  start: number;
}) => `${slot.unitId}|${slot.date}|${slot.start}`;
