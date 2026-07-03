import { useState } from "react";
import {
  FACTORS,
  QUESTIONS,
  INSURANCE_PSB_NOTE,
  QUEBEC_INSURANCE_PROVIDERS,
  type ChecklistQuestion,
} from "@/lib/taxData";
import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { Check, ExternalLink, ShieldCheck } from "lucide-react";

function InsurancePanel() {
  const [providerName, setProviderName] = useState<string>("");
  const provider = QUEBEC_INSURANCE_PROVIDERS.find((p) => p.name === providerName);

  return (
    <div className="mt-4 rounded-md border border-border bg-muted/30 p-4">
      <Accordion type="single" collapsible className="w-full">
        <AccordionItem value="why" className="border-b-0">
          <AccordionTrigger className="py-2 text-sm font-semibold hover:no-underline">
            <span className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 shrink-0 text-chart-3" />
              Why carrying your own insurance lowers your PSB risk
            </span>
          </AccordionTrigger>
          <AccordionContent>
            <div className="space-y-2 text-sm leading-relaxed text-muted-foreground">
              {INSURANCE_PSB_NOTE.map((para, i) => (
                <p key={i}>{para}</p>
              ))}
            </div>
          </AccordionContent>
        </AccordionItem>
      </Accordion>

      <div className="mt-2 border-t border-border pt-3">
        <Label className="text-sm font-semibold">
          Browse Québec E&amp;O / cyber providers
        </Label>
        <p className="mt-1 text-xs text-muted-foreground">
          Indicative annual premiums (CAD) for a solo software / blockchain contractor —
          always get a real quote.
        </p>
        <Select value={providerName} onValueChange={setProviderName}>
          <SelectTrigger className="mt-2" data-testid="select-insurance-provider">
            <SelectValue placeholder="Select a provider…" />
          </SelectTrigger>
          <SelectContent>
            {QUEBEC_INSURANCE_PROVIDERS.map((p) => (
              <SelectItem key={p.name} value={p.name}>
                {p.name} — {p.kind}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {provider && (
          <div
            className="mt-3 rounded-md border border-border bg-background p-3 text-sm"
            data-testid="insurance-provider-detail"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="font-semibold">{provider.name}</p>
                <p className="text-xs text-muted-foreground">{provider.kind}</p>
              </div>
              <a
                href={provider.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex shrink-0 items-center gap-1 text-xs font-medium text-primary hover:underline"
              >
                Visit <ExternalLink className="h-3 w-3" />
              </a>
            </div>
            <dl className="mt-2 grid gap-1.5">
              <div className="flex gap-2">
                <dt className="w-20 shrink-0 text-xs font-medium text-muted-foreground">Coverage</dt>
                <dd className="flex-1">{provider.coverage}</dd>
              </div>
              <div className="flex gap-2">
                <dt className="w-20 shrink-0 text-xs font-medium text-muted-foreground">Typical cost</dt>
                <dd className="flex-1 font-medium tabular-nums">{provider.quoteRange}</dd>
              </div>
              <div className="flex gap-2">
                <dt className="w-20 shrink-0 text-xs font-medium text-muted-foreground">Best for</dt>
                <dd className="flex-1">{provider.focus}</dd>
              </div>
            </dl>
          </div>
        )}

        <p className="mt-2 text-xs text-muted-foreground">
          Not insurance advice. Figures are indicative 2025–26 ranges; blockchain / crypto
          exposure raises premiums and may require specialty markets.
        </p>
      </div>
    </div>
  );
}

interface Props {
  answers: Record<string, string>;
  onChange: (id: string, value: string) => void;
}

function QuestionBlock({
  q,
  value,
  onChange,
  index,
}: {
  q: ChecklistQuestion;
  value?: string;
  onChange: (v: string) => void;
  index: number;
}) {
  return (
    <div className="py-5 first:pt-0 last:pb-0" data-testid={`question-${q.id}`}>
      <div className="flex gap-3">
        <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-muted text-xs font-semibold text-muted-foreground">
          {index}
        </span>
        <div className="flex-1">
          <Label className="text-base font-semibold leading-snug">{q.question}</Label>
          <p className="mt-1 text-sm text-muted-foreground">{q.help}</p>
          <div className="mt-3 grid gap-2">
            {q.options.map((opt) => {
              const selected = value === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => onChange(opt.value)}
                  data-testid={`option-${q.id}-${opt.value}`}
                  className={cn(
                    "group flex items-center gap-3 rounded-md border px-3 py-2.5 text-left text-sm transition-colors",
                    selected
                      ? opt.direction === "employee"
                        ? "border-destructive/60 bg-destructive/10"
                        : "border-chart-3/60 bg-chart-3/10"
                      : "border-border hover-elevate",
                  )}
                >
                  <span
                    className={cn(
                      "flex h-4 w-4 shrink-0 items-center justify-center rounded-full border",
                      selected
                        ? opt.direction === "employee"
                          ? "border-destructive bg-destructive text-destructive-foreground"
                          : "border-chart-3 bg-chart-3 text-white"
                        : "border-input",
                    )}
                  >
                    {selected && <Check className="h-3 w-3" strokeWidth={3} />}
                  </span>
                  <span className="flex-1">{opt.label}</span>
                  <span
                    className={cn(
                      "shrink-0 rounded px-1.5 py-0.5 text-xs font-medium tabular-nums",
                      opt.direction === "employee"
                        ? "text-destructive"
                        : "text-chart-3",
                    )}
                  >
                    {opt.weight > 0 ? `+${opt.weight}` : opt.weight}
                  </span>
                </button>
              );
            })}
          </div>
          {q.id === "risk_liability" && <InsurancePanel />}
        </div>
      </div>
    </div>
  );
}

export function Checklist({ answers, onChange }: Props) {
  let qIndex = 0;
  return (
    <div className="space-y-6">
      <div className="rounded-lg border border-border bg-muted/40 p-4 text-sm text-muted-foreground">
        <p>
          The CRA and Revenu Québec assess whether your incorporated employee would
          reasonably be regarded as an <strong>employee of the client but for the
          corporation</strong> (Income Tax Act s.&nbsp;125(7)). Answer each factor below.
          Choices tagged <span className="font-medium text-destructive">red (+)</span> push
          toward employee-like / higher PSB risk; choices tagged{" "}
          <span className="font-medium text-chart-3">green (–)</span> point toward an
          independent business.
        </p>
      </div>

      {FACTORS.map((factor) => {
        const fq = QUESTIONS.filter((q) => q.factor === factor.key);
        return (
          <Card key={factor.key} className="overflow-hidden p-0">
            <div className="border-b border-card-border bg-muted/30 px-5 py-4">
              <h3 className="text-lg font-semibold">{factor.label}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{factor.blurb}</p>
            </div>
            <div className="divide-y divide-border px-5">
              {fq.map((q) => {
                qIndex += 1;
                return (
                  <QuestionBlock
                    key={q.id}
                    q={q}
                    index={qIndex}
                    value={answers[q.id]}
                    onChange={(v) => onChange(q.id, v)}
                  />
                );
              })}
            </div>
          </Card>
        );
      })}
    </div>
  );
}
