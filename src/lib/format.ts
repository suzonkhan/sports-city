/** Whole taka, for example "BDT 5,000". */
export function formatBdt(amount: number): string {
  return `BDT ${amount.toLocaleString("en-US")}`;
}

/** A calendar day (ISO date) written in English. It has no time zone. */
export function formatDate(
  iso: string,
  options: Intl.DateTimeFormatOptions,
): string {
  return new Intl.DateTimeFormat("en-GB", {
    ...options,
    timeZone: "UTC",
  }).format(new Date(iso));
}
