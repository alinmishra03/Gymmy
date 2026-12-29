"use client";

import Link from "next/link";
import { useState } from "react";
import { ExternalLink } from "lucide-react";
import { DataTable } from "@/components/console/data-table";
import { Panel, Switch } from "@/components/console/primitives";
import { TwoLine } from "@/components/console/status";
import { SearchInput } from "./search-input";

export interface ContentRow {
  id: string;
  title: string;
  subtitle: string;
  meta: string;
  detail: string;
  href: string;
}

/** Shared list for programs and nutrition content with a local (preview) publish toggle. */
export function ContentTable({
  rows,
  noun,
  metaHeader,
  detailHeader,
}: {
  rows: ContentRow[];
  noun: string;
  metaHeader: string;
  detailHeader: string;
}) {
  const [query, setQuery] = useState("");
  const [hidden, setHidden] = useState<Record<string, boolean>>({});
  const normalized = query.trim().toLowerCase();
  const filtered = rows.filter(
    (row) => normalized === "" || row.title.toLowerCase().includes(normalized) || row.subtitle.toLowerCase().includes(normalized)
  );
  const published = rows.filter((row) => !hidden[row.id]).length;

  return (
    <Panel flush>
      <div className="flex flex-col gap-3 border-b hairline p-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <SearchInput id={noun + "-search"} label={"Search " + noun} value={query} onChange={setQuery} placeholder={"Search " + noun} />
        <p role="status" aria-live="polite" className="text-xs text-fog">
          {published} of {rows.length} published
        </p>
      </div>
      <DataTable
        caption={noun}
        rows={filtered}
        rowKey={(row) => row.id}
        empty={"No " + noun + " match that search."}
        columns={[
          { key: "title", header: "Title", primary: true, cell: (row) => <TwoLine title={row.title} subtitle={row.subtitle} /> },
          { key: "meta", header: metaHeader, cell: (row) => row.meta },
          { key: "detail", header: detailHeader, cell: (row) => row.detail },
          {
            key: "view",
            header: "Page",
            cell: (row) => (
              <Link href={row.href} className="inline-flex items-center gap-1.5 text-bone hover:text-ember">
                View
                <ExternalLink aria-hidden className="size-3.5" />
              </Link>
            ),
          },
          {
            key: "published",
            header: "Published",
            align: "right",
            cell: (row) => (
              <Switch
                checked={!hidden[row.id]}
                onChange={(next) => setHidden((current) => ({ ...current, [row.id]: !next }))}
                label={"Publish " + row.title}
              />
            ),
          },
        ]}
      />
      <p className="border-t hairline px-5 py-3 text-xs text-smoke sm:px-6">
        Publish toggles are not connected and do not change the public site.
      </p>
    </Panel>
  );
}
