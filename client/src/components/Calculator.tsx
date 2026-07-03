import { EXPENSE_CATEGORIES, type FiscalYearBasis } from "@/lib/taxData";
import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { cad, parseNum } from "@/lib/format";
import { cn } from "@/lib/utils";
import { Check, X } from "lucide-react";

interface Props {
  grossRevenue: number;
  expenses: Record<string, number>;
  fiscalBasis: FiscalYearBasis;
  onRevenue: (n: number) => void;
  onExpense: (key: string, n: number) => void;
  onBasis: (b: FiscalYearBasis) => void;
}

function MoneyInput({
  id,
  value,
  onChange,
  placeholder,
}: {
  id: string;
  value: number;
  onChange: (n: number) => void;
  placeholder?: string;
}) {
  return (
    <div className="relative">
      <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">
        $
      </span>
      <Input
        id={id}
        inputMode="numeric"
        className="pl-7 text-right tabular-nums"
        value={value ? value.toLocaleString("en-CA") : ""}
        placeholder={placeholder ?? "0"}
        onChange={(e) => onChange(parseNum(e.target.value))}
        data-testid={`input-${id}`}
      />
    </div>
  );
}

export function Calculator({
  grossRevenue,
  expenses,
  fiscalBasis,
  onRevenue,
  onExpense,
  onBasis,
}: Props) {
  const totalExpenses = EXPENSE_CATEGORIES.reduce(
    (a, c) => a + (Number(expenses[c.key]) || 0),
    0,
  );

  return (
    <div className="space-y-6">
      <Card className="p-6">
        <h3 className="text-lg font-semibold">Contract revenue</h3>
        <p className="mt-1 text-sm text-muted-foreground">
          Enter the gross revenue your corporation bills the client in the fiscal year.
        </p>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <Label htmlFor="grossRevenue" className="text-sm">
              Gross annual revenue
            </Label>
            <div className="mt-1.5">
              <MoneyInput id="grossRevenue" value={grossRevenue} onChange={onRevenue} placeholder="180,000" />
            </div>
          </div>
          <div>
            <Label className="text-sm">Fiscal-year basis (CCPC SBD rate)</Label>
            <div className="mt-1.5 grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => onBasis("pre")}
                data-testid="button-basis-pre"
                className={cn(
                  "rounded-md border px-3 py-2 text-sm transition-colors",
                  fiscalBasis === "pre" ? "border-primary bg-accent font-medium text-accent-foreground" : "border-border hover-elevate",
                )}
              >
                Begins on/before Apr 29 2026
                <span className="block text-xs text-muted-foreground">12.2% SBD</span>
              </button>
              <button
                type="button"
                onClick={() => onBasis("post")}
                data-testid="button-basis-post"
                className={cn(
                  "rounded-md border px-3 py-2 text-sm transition-colors",
                  fiscalBasis === "post" ? "border-primary bg-accent font-medium text-accent-foreground" : "border-border hover-elevate",
                )}
              >
                Begins after Apr 29 2026
                <span className="block text-xs text-muted-foreground">11.2% SBD</span>
              </button>
            </div>
          </div>
        </div>
      </Card>

      <Card className="overflow-hidden p-0">
        <div className="border-b border-card-border px-6 py-4">
          <h3 className="text-lg font-semibold">Business expenses</h3>
          <p className="mt-1 text-sm text-muted-foreground">
            Enter what you expect to spend in each category. The badges show whether the
            expense survives as a deduction under PSB rules (Income Tax Act s.&nbsp;18(1)(p)).
          </p>
        </div>
        <div className="divide-y divide-border">
          {EXPENSE_CATEGORIES.map((c) => (
            <div
              key={c.key}
              className="flex flex-col gap-3 px-6 py-3.5 sm:flex-row sm:items-center"
              data-testid={`expense-row-${c.key}`}
            >
              <div className="flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-sm font-medium">{c.label}</span>
                  {c.psbDeductible ? (
                    <span className="inline-flex items-center gap-1 rounded bg-chart-3/15 px-1.5 py-0.5 text-xs font-medium text-chart-3">
                      <Check className="h-3 w-3" /> PSB-deductible
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 rounded bg-destructive/15 px-1.5 py-0.5 text-xs font-medium text-destructive">
                      <X className="h-3 w-3" /> Lost if PSB
                    </span>
                  )}
                </div>
                <p className="mt-0.5 text-xs text-muted-foreground">{c.note}</p>
              </div>
              <div className="w-full sm:w-40">
                <MoneyInput
                  id={`exp-${c.key}`}
                  value={expenses[c.key] || 0}
                  onChange={(n) => onExpense(c.key, n)}
                />
              </div>
            </div>
          ))}
        </div>
        <div className="flex items-center justify-between border-t border-card-border bg-muted/30 px-6 py-3">
          <span className="text-sm font-medium">Total expenses</span>
          <span className="text-sm font-semibold tabular-nums" data-testid="text-total-expenses">
            {cad(totalExpenses)}
          </span>
        </div>
      </Card>
    </div>
  );
}
