"use client";
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { Badge, Button, Card, EmptyRow, tdClass, thClass, tableClass } from "@/components/ui/kit";
import { Modal, ActionButton } from "@/components/ui/client";
import { ResourceForm, type Relations } from "./resource-form";
import { RESOURCES } from "@/lib/resources";
import { deleteResourceAction, saveResourceAction } from "@/app/actions/resources";

type Row = Record<string, unknown> & { id: string };

function cell(v: unknown, type: string, options?: [string, string][], rel?: [string, string][]) {
  if (v === null || v === undefined || v === "") return <span className="text-ink-600">—</span>;
  if (type === "bool") return v ? <Badge tone="green">Yes</Badge> : <Badge>No</Badge>;
  if (type === "select") {
    const label = options?.find(([k]) => k === v)?.[1] ?? String(v);
    const tone = v === "active" || v === "published" ? "green" : v === "coming_soon" || v === "draft" ? "amber" : "gray";
    return <Badge tone={tone}>{label}</Badge>;
  }
  if (type === "relation") return <>{rel?.find(([k]) => k === v)?.[1] ?? "—"}</>;
  if (type === "datetime") return <>{new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Dhaka" }).format(new Date(String(v)))}</>;
  return <>{String(v)}</>;
}

export function ResourceManager({ resource, rows, relations, defaults, canEdit = true }: { resource: string; rows: Row[]; relations?: Relations; defaults?: Record<string, unknown>; canEdit?: boolean }) {
  const res = RESOURCES[resource];
  const router = useRouter();
  const [editing, setEditing] = useState<Row | "new" | null>(null);
  const [q, setQ] = useState("");
  const listFields = res.fields.filter((f) => f.list);
  const filtered = useMemo(() => {
    const t = q.trim().toLowerCase();
    return t ? rows.filter((r) => JSON.stringify(Object.values(r)).toLowerCase().includes(t)) : rows;
  }, [rows, q]);

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <input aria-label="Filter" placeholder={`Filter ${res.plural.toLowerCase()}…`} value={q} onChange={(e) => setQ(e.target.value)} className="min-h-9 w-64 max-w-full rounded-lg border border-ink-300 bg-white px-3" />
        {canEdit ? <Button size="sm" onClick={() => setEditing("new")}><Plus className="size-4" aria-hidden />New {res.singular}</Button> : null}
      </div>
      {filtered.length === 0 ? <EmptyRow>No {res.plural.toLowerCase()} yet.</EmptyRow> : (
        <Card className="overflow-x-auto">
          <table className={tableClass}>
            <thead className="border-b border-ink-100 bg-surface"><tr>{listFields.map((f) => <th key={f.name} className={thClass}>{f.label}</th>)}<th className={thClass} /></tr></thead>
            <tbody className="divide-y divide-ink-100">
              {filtered.map((r) => (
                <tr key={r.id}>
                  {listFields.map((f) => <td key={f.name} className={tdClass}>{cell(r[f.name], f.type, f.options, relations?.[f.rel ?? ""])}</td>)}
                  <td className={`${tdClass} text-right`}>
                    {canEdit ? <div className="flex justify-end gap-1">
                      <Button size="xs" variant="outline" onClick={() => setEditing(r)} aria-label={`Edit ${String(r[res.titleField])}`}><Pencil className="size-3.5" aria-hidden />Edit</Button>
                      <ActionButton size="xs" variant="ghost" label={<Trash2 className="size-3.5" aria-label="Delete" />} confirm={`Delete “${String(r[res.titleField])}”? This cannot be undone.`} action={deleteResourceAction.bind(null, resource, r.id)} onDone={() => router.refresh()} />
                    </div> : null}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}
      <Modal open={editing !== null} onClose={() => setEditing(null)} title={editing === "new" ? `New ${res.singular}` : `Edit ${res.singular}`} wide>
        {editing ? (
          <ResourceForm
            key={editing === "new" ? "new" : editing.id}
            fields={res.fields} relations={relations}
            initial={editing === "new" ? (defaults ?? null) : editing}
            suggestSlugFrom={res.fields.find((f) => f.name === "name_en") ? "name_en" : res.titleField === "title" ? undefined : undefined}
            onSubmit={(v) => saveResourceAction(resource, editing === "new" ? null : editing.id, v)}
            onDone={() => { setEditing(null); router.refresh(); }}
          />
        ) : null}
      </Modal>
    </div>
  );
}
