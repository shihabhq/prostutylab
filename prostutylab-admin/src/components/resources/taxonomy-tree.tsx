"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { DndContext, KeyboardSensor, PointerSensor, closestCenter, useSensor, useSensors, type DragEndEvent } from "@dnd-kit/core";
import { SortableContext, arrayMove, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { ChevronDown, ChevronRight, GripVertical, Pencil, Plus } from "lucide-react";
import { Badge, Button, Card } from "@/components/ui/kit";
import { Modal, useToast } from "@/components/ui/client";
import { ResourceForm, type Relations } from "./resource-form";
import { RESOURCES } from "@/lib/resources";
import { reorderAction, saveResourceAction } from "@/app/actions/resources";
import { formatNumber } from "@/shared/format";

export interface TNode { id: string; name_bn: string; slug: string; status: string; sort_order: number; chapter_number?: number | null; counts?: { total: number; approved: number } }
interface Tree { subjects: TNode[]; chapters: (TNode & { subject_id: string })[]; topics: (TNode & { chapter_id: string })[]; categories: TNode[] }
type Edit = { res: "subjects" | "chapters" | "topics" | "categories"; row: Record<string, unknown> | null; defaults?: Record<string, unknown> };

const tone = (s: string) => (s === "active" ? "green" : s === "coming_soon" ? "amber" : "gray") as "green" | "amber" | "gray";

function Item({ n, depth, kind, onEdit, onAdd, open, toggle, hasKids }: { n: TNode; depth: number; kind: string; onEdit: () => void; onAdd?: () => void; open?: boolean; toggle?: () => void; hasKids?: boolean }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: n.id });
  return (
    <div ref={setNodeRef} style={{ transform: CSS.Transform.toString(transform), transition, marginLeft: depth * 22 }} className={`flex items-center gap-2 rounded-lg border border-ink-100 bg-white px-2 py-1.5 ${isDragging ? "z-10 shadow-lift" : ""}`}>
      <button type="button" className="cursor-grab touch-none rounded p-1 text-ink-600 hover:bg-ink-100" aria-label={`Drag ${n.name_bn}`} {...attributes} {...listeners}><GripVertical className="size-4" /></button>
      {toggle ? <button type="button" onClick={toggle} aria-expanded={open} aria-label={open ? "Collapse" : "Expand"} className="rounded p-0.5 hover:bg-ink-100">{open ? <ChevronDown className="size-4" /> : <ChevronRight className="size-4" />}</button> : <span className="w-5" />}
      <span className="min-w-0 flex-1 truncate font-semibold">{n.chapter_number ? `${n.chapter_number}. ` : ""}{n.name_bn} <span className="font-mono text-xs font-normal text-ink-600">/{n.slug}</span></span>
      {n.counts ? <span className="hidden text-sm text-ink-600 sm:inline" title="approved / total questions">{formatNumber(n.counts.approved)}/{formatNumber(n.counts.total)} Q</span> : null}
      <Badge tone={tone(n.status)}>{n.status.replace("_", " ")}</Badge>
      {onAdd ? <Button size="xs" variant="ghost" onClick={onAdd} aria-label={`Add child to ${n.name_bn}`}><Plus className="size-3.5" aria-hidden />{kind}</Button> : null}
      <Button size="xs" variant="outline" onClick={onEdit}><Pencil className="size-3.5" aria-hidden />Edit</Button>
    </div>
  );
}

export function TaxonomyTree({ tree, relations }: { tree: Tree; relations: Relations }) {
  const router = useRouter();
  const toast = useToast();
  const [open, setOpen] = useState<Record<string, boolean>>({});
  const [edit, setEdit] = useState<Edit | null>(null);
  const [data, setData] = useState(tree);
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 5 } }), useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }));

  async function reorder<T extends TNode>(res: string, list: T[], e: DragEndEvent, apply: (next: T[]) => void) {
    if (!e.over || e.active.id === e.over.id) return;
    const next = arrayMove(list, list.findIndex((x) => x.id === e.active.id), list.findIndex((x) => x.id === e.over!.id));
    apply(next);
    const r = await reorderAction(res, next.map((x) => x.id));
    toast(r.message ?? "Saved", r.ok ? "ok" : "error");
  }

  const subjectsKey = "subjects";
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        <Button size="sm" onClick={() => setEdit({ res: "subjects", row: null })}><Plus className="size-4" aria-hidden />Subject</Button>
        <Button size="sm" variant="outline" onClick={() => setEdit({ res: "categories", row: null })}>Exam categories</Button>
      </div>

      <Card className="space-y-1.5 p-3">
        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={(e) => reorder("subjects", data.subjects, e, (subjects) => setData({ ...data, subjects }))}>
          <SortableContext items={data.subjects.map((s) => s.id)} strategy={verticalListSortingStrategy}>
            {data.subjects.map((s) => {
              const chs = data.chapters.filter((c) => c.subject_id === s.id);
              return (
                <div key={s.id} className="space-y-1.5">
                  <Item n={s} depth={0} kind="Chapter" hasKids={chs.length > 0} open={!!open[s.id]} toggle={() => setOpen({ ...open, [s.id]: !open[s.id] })}
                    onEdit={() => setEdit({ res: "subjects", row: s as unknown as Record<string, unknown> })} onAdd={() => setEdit({ res: "chapters", row: null, defaults: { subject_id: s.id } })} />
                  {open[s.id] ? (
                    <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={(e) => reorder("chapters", chs, e, (next) => setData({ ...data, chapters: [...data.chapters.filter((c) => c.subject_id !== s.id), ...next] }))}>
                      <SortableContext items={chs.map((c) => c.id)} strategy={verticalListSortingStrategy}>
                        {chs.map((c) => {
                          const tps = data.topics.filter((t) => t.chapter_id === c.id);
                          return (
                            <div key={c.id} className="space-y-1.5">
                              <Item n={c} depth={1} kind="Topic" open={!!open[c.id]} toggle={() => setOpen({ ...open, [c.id]: !open[c.id] })}
                                onEdit={() => setEdit({ res: "chapters", row: c as unknown as Record<string, unknown> })} onAdd={() => setEdit({ res: "topics", row: null, defaults: { chapter_id: c.id } })} />
                              {open[c.id] ? (
                                <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={(e) => reorder("topics", tps, e, (next) => setData({ ...data, topics: [...data.topics.filter((t) => t.chapter_id !== c.id), ...next] }))}>
                                  <SortableContext items={tps.map((t) => t.id)} strategy={verticalListSortingStrategy}>
                                    {tps.map((t) => <Item key={t.id} n={t} depth={2} kind="" onEdit={() => setEdit({ res: "topics", row: t as unknown as Record<string, unknown> })} />)}
                                    {!tps.length ? <p className="ml-14 text-sm text-ink-600">No topics yet.</p> : null}
                                  </SortableContext>
                                </DndContext>
                              ) : null}
                            </div>
                          );
                        })}
                        {!chs.length ? <p className="ml-6 text-sm text-ink-600">No chapters yet.</p> : null}
                      </SortableContext>
                    </DndContext>
                  ) : null}
                </div>
              );
            })}
          </SortableContext>
        </DndContext>
        {!data.subjects.length ? <p className="p-4 text-center text-ink-600">No subjects yet. Create one to start.</p> : null}
      </Card>
      <p className="text-sm text-ink-600">Drag the handles to reorder. The “x/y Q” figure is approved / total questions: switch a topic to <em>Active</em> once it has enough approved questions.</p>

      <Modal open={!!edit} onClose={() => setEdit(null)} title={edit ? `${edit.row ? "Edit" : "New"} ${RESOURCES[edit.res].singular}` : ""} wide>
        {edit ? (
          <ResourceForm key={`${edit.res}-${(edit.row as { id?: string } | null)?.id ?? "new"}`} fields={RESOURCES[edit.res].fields} relations={relations}
            initial={edit.row ?? edit.defaults ?? null} suggestSlugFrom={edit.res === "categories" || edit.res === "subjects" || edit.res === "chapters" || edit.res === "topics" ? "name_en" : undefined}
            onSubmit={(v) => saveResourceAction(edit.res, (edit.row as { id?: string } | null)?.id ?? null, v)}
            onDone={() => { setEdit(null); router.refresh(); }} />
        ) : null}
      </Modal>
      <span hidden>{subjectsKey}</span>
    </div>
  );
}
