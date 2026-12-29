import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { RecordList, Toolbar } from "@/components/console";
import { Panel } from "@/components/dashboard";
import { SearchField } from "@/components/forms";
import { AppText } from "@/components/typography";
import { Button, Toggle } from "@/components/ui";
import { useGo } from "@/lib/navigation";

export interface ContentRow {
  id: string;
  title: string;
  subtitle: string;
  fields: [label: string, value: string][];
  href: string;
}

/** Admin list for programs and guides, with a publish switch that only changes this screen. */
export function ContentManager({ title, noun, rows }: { title: string; noun: string; rows: ContentRow[] }) {
  const go = useGo();
  const [query, setQuery] = useState("");
  const [hidden, setHidden] = useState<Record<string, boolean>>({});
  const search = query.trim().toLowerCase();
  const visible = rows.filter((row) => `${row.title}\n${row.subtitle}`.toLowerCase().includes(search));
  const published = rows.filter((row) => !hidden[row.id]).length;

  return (
    <>
      <Panel title={title} description={`${published} of ${rows.length} published`}>
        <Toolbar>
          <SearchField label={`Search ${noun}`} placeholder={`Search ${noun}`} value={query} onChange={setQuery} />
        </Toolbar>
        <RecordList
          empty={`No ${noun} match that search.`}
          items={visible.map((row) => ({
            id: row.id,
            title: row.title,
            subtitle: row.subtitle,
            fields: row.fields,
            actions: (
              <View style={styles.actions}>
                <Toggle
                  label={`Publish ${row.title}`}
                  value={!hidden[row.id]}
                  onChange={(next) => setHidden((current) => ({ ...current, [row.id]: !next }))}
                />
                <AppText style={styles.status}>{hidden[row.id] ? "Hidden" : "Published"}</AppText>
                <Button variant="outline" label="View" hint={`View ${row.title}`} onPress={() => go(row.href)} />
              </View>
            ),
          }))}
        />
      </Panel>
      <AppText variant="caption">Publish toggles are not connected and do not change the website or the app.</AppText>
    </>
  );
}

const styles = StyleSheet.create({
  actions: { flexDirection: "row", alignItems: "center", gap: 12 },
  status: { flex: 1 },
});
