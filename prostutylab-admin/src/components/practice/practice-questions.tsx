"use client";
import { useEffect, useState } from "react";
import { Card, inputClass } from "@/components/ui/kit";
import { QuestionLinks } from "./question-links";
import { getTaxonomyAction } from "@/app/actions/taxonomy-data";
import type { Tax } from "@/components/questions/question-editor";

/** Manage the questions of a fixed practice set. */
export function PracticeQuestions({ sets }: { sets: { id: string; title: string }[] }) {
  const [id, setId] = useState("");
  const [tax, setTax] = useState<Tax | null>(null);
  useEffect(() => { void getTaxonomyAction().then(setTax); }, []);
  return (
    <Card className="space-y-3 p-4">
      <h2 className="text-xl">Questions in a fixed set</h2>
      <select aria-label="Practice set" value={id} onChange={(e) => setId(e.target.value)} className={inputClass}>
        <option value="">— choose a fixed set —</option>{sets.map((s) => <option key={s.id} value={s.id}>{s.title}</option>)}
      </select>
      {id && tax ? <QuestionLinks key={id} kind="practice" ownerId={id} tax={tax} /> : <p className="text-ink-600">Random sets draw questions from their scope automatically.</p>}
    </Card>
  );
}
