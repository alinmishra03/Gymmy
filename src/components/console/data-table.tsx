import { cn } from "@/lib/cn";

export interface Column<Row> {
  key: string;
  header: string;
  cell: (row: Row) => React.ReactNode;
  align?: "left" | "right";
  /** Shown as the card title on small screens. */
  primary?: boolean;
}

interface DataTableProps<Row> {
  caption: string;
  columns: Column<Row>[];
  rows: Row[];
  rowKey: (row: Row) => string;
  empty?: string;
}

/** Table when its container is wide enough; stacked record cards otherwise (no page-level horizontal scroll). */
export function DataTable<Row>({ caption, columns, rows, rowKey, empty = "No records match." }: DataTableProps<Row>) {
  if (rows.length === 0) {
    return <p className="px-5 py-12 text-center text-sm text-fog sm:px-6">{empty}</p>;
  }

  const primary = columns.find((column) => column.primary) ?? columns[0];
  const secondary = columns.filter((column) => column !== primary);

  return (
    <div className="@container">
      <div className="hidden overflow-x-auto @3xl:block">
        <table className="w-full table-auto text-left text-sm">
          <caption className="sr-only">{caption}</caption>
          <thead>
            <tr className="border-b hairline">
              {columns.map((column) => (
                <th
                  key={column.key}
                  scope="col"
                  className={cn(
                    "px-6 py-3 font-mono text-[10px] font-medium tracking-[0.14em] whitespace-nowrap text-smoke uppercase",
                    column.align === "right" && "text-right"
                  )}
                >
                  {column.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={rowKey(row)} className="border-b hairline transition-colors last:border-b-0 hover:bg-graphite/50">
                {columns.map((column) => (
                  <td key={column.key} className={cn("px-6 py-4 align-middle text-fog", column.align === "right" && "text-right")}>
                    {column.cell(row)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ul className="@3xl:hidden" aria-label={caption}>
        {rows.map((row) => (
          <li key={rowKey(row)} className="border-b hairline p-5 last:border-b-0">
            <div className="text-sm">{primary.cell(row)}</div>
            <dl className="mt-3 space-y-2">
              {secondary.map((column) => (
                <div key={column.key} className="flex items-center justify-between gap-4 text-sm">
                  <dt className="shrink-0 font-mono text-[10px] tracking-[0.14em] text-smoke uppercase">{column.header}</dt>
                  <dd className="min-w-0 text-right text-fog">{column.cell(row)}</dd>
                </div>
              ))}
            </dl>
          </li>
        ))}
      </ul>
    </div>
  );
}
