import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { ShieldCheck, Sparkles } from "lucide-react";
import { TokenSlip } from "@/components/token-slip";
import { t } from "@/lib/i18n";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useOpd } from "@/components/opd-store";
import { DEPARTMENTS, PRIORITIES, SLOTS, bestHour, patientsAhead, type DeptId, type Patient, type Priority, type SlotId } from "@/lib/opd";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Patient Token Kiosk — MediQueue OPD" },
      { name: "description", content: "Get your OPD token instantly with a transparent predicted waiting time." },
      { property: "og:title", content: "Patient Token Kiosk — MediQueue OPD" },
      { property: "og:description", content: "Get your OPD token instantly with a transparent predicted waiting time." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Kiosk,
});

function Kiosk() {
  const { addPatient, queue, lang } = useOpd();
  const [name, setName] = useState("");
  const [age, setAge] = useState("");
  const [d, setD] = useState<DeptId | "">("");
  const [s, setS] = useState<SlotId | "">("");
  const [pri, setPri] = useState<Priority | "none">("none");
  const [slip, setSlip] = useState<{ patient: Patient; ahead: number } | null>(null);
  const ageN = Number(age);
  const valid = name.trim().length > 1 && ageN > 0 && ageN < 120 && d && s;
  const best = d ? bestHour(d) : null;

  return (
    <div className="grid gap-8 lg:grid-cols-2">
      <section className="rounded-2xl border bg-card p-6 shadow-soft">
        <h1 className="text-2xl font-semibold">{t(lang, "welcome")}</h1>
        <p className="mt-1 text-sm text-muted-foreground">{t(lang, "sub")}</p>
        <form
          className="mt-6 space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            if (!valid) return;
            const priority = pri === "none" ? undefined : pri;
            const ahead = patientsAhead(queue, d, priority ? { priority } : {});
            setSlip({ patient: addPatient(name.trim(), ageN, d, s, priority), ahead });
          }}
        >
          <div className="space-y-1.5"><Label htmlFor="name">{t(lang, "name")}</Label><Input id="name" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Meera Joshi" /></div>
          <div className="space-y-1.5"><Label htmlFor="age">{t(lang, "age")}</Label><Input id="age" type="number" min={1} max={119} value={age} onChange={(e) => setAge(e.target.value)} placeholder="e.g. 42" /></div>
          <div className="space-y-1.5">
            <Label>{t(lang, "dept")}</Label>
            <Select value={d} onValueChange={(v) => setD(v as DeptId)}>
              <SelectTrigger aria-label="OPD Department"><SelectValue placeholder="Select department" /></SelectTrigger>
              <SelectContent>{DEPARTMENTS.map((x) => <SelectItem key={x.id} value={x.id}>{x.label} · ₹{x.fee} sample fee</SelectItem>)}</SelectContent>
            </Select>
            {best && <p className="flex items-center gap-1 text-xs text-primary"><Sparkles className="h-3 w-3" />{t(lang, "best")}: {best.hour} (~{best.minutes} min avg)</p>}
          </div>
          <div className="space-y-1.5">
            <Label>{t(lang, "time")}</Label>
            <Select value={s} onValueChange={(v) => setS(v as SlotId)}>
              <SelectTrigger aria-label="Visit Time"><SelectValue placeholder="Select visit time" /></SelectTrigger>
              <SelectContent>{SLOTS.map((x) => <SelectItem key={x.id} value={x.id}>{x.label}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label>{t(lang, "priorityQ")}</Label>
            <Select value={pri} onValueChange={(v) => setPri(v as Priority | "none")}>
              <SelectTrigger aria-label="Priority queue"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="none">{t(lang, "none")}</SelectItem>
                {PRIORITIES.map((x) => <SelectItem key={x.id} value={x.id}>{lang === "hi" ? x.hi : x.label}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <Button type="submit" size="lg" className="w-full" disabled={!valid}>{t(lang, "generate")}</Button>
        </form>
      </section>

      <section>
        {slip ? <TokenSlip patient={slip.patient} issuedAhead={slip.ahead} /> : (
          <div className="grid h-full min-h-72 place-items-center rounded-2xl border border-dashed bg-secondary/50 p-8 text-center text-muted-foreground">
            <div><ShieldCheck className="mx-auto mb-3 h-10 w-10 text-primary" />{t(lang, "placeholder")}</div>
          </div>
        )}
      </section>
    </div>
  );
}
