import { LivePrice } from "@/components/shared/live-price";
import type { PriceTable as Prices } from "@/data/sports";
import { formatBdt } from "@/lib/format";

export function PriceTable({ table }: { table: Prices }) {
  return (
    <div className="overflow-hidden rounded-lg border bg-card text-card-foreground">
      <table className="w-full text-left text-sm sm:text-base">
        <caption className="bg-stage px-5 py-4 text-left font-heading font-bold text-stage-foreground">
          {table.title}
        </caption>
        <thead className="sr-only">
          <tr>
            <th scope="col">Item</th>
            <th scope="col">For</th>
            <th scope="col">Price</th>
          </tr>
        </thead>
        <tbody>
          {table.rows.map((row) => (
            <tr key={row.label} className="border-t first:border-t-0">
              <th scope="row" className="px-5 py-3 font-medium">
                {row.label}
              </th>
              <td className="px-2 py-3 text-muted-foreground">{row.unit}</td>
              <td className="px-5 py-3 text-right font-semibold whitespace-nowrap tabular-nums">
                {typeof row.price === "number" ? (
                  formatBdt(row.price)
                ) : (
                  <LivePrice paths={[row.price]} />
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {table.note && (
        <p className="border-t px-5 py-3 text-sm text-muted-foreground">
          {table.note}
        </p>
      )}
    </div>
  );
}
