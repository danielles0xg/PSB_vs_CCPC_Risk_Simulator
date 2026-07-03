import { EXPENSE_CATEGORIES, RATES, type ComparisonResult, type FiscalYearBasis, ccpcSbdRate } from "@/lib/taxData";
import { Card } from "@/components/ui/card";
import { cad, pct } from "@/lib/format";
import { cn } from "@/lib/utils";
import { ArrowRight, TrendingUp, Wallet, Receipt, Percent } from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RTooltip,
  ResponsiveContainer,
  Cell,
  LabelList,
} from "recharts";

interface Props {
  comparison: ComparisonResult;
  grossRevenue: number;
  expenses: Record<string, number>;
  fiscalBasis: FiscalYearBasis;
}

function StatCard({
  icon: Icon,
  label,
  value,
  sub,
  tone,
}: {
  icon: any;
  label: string;
  value: string;
  sub: string;
  tone: "bad" | "neutral";
}) {
  return (
    <Card className="p-5">
      <div className="flex items-center gap-2 text-muted-foreground">
        <Icon className="h-4 w-4" />
        <span className="text-sm font-medium">{label}</span>
      </div>
      <div
        className={cn(
          "mt-2 text-2xl font-bold tabular-nums",
          tone === "bad" ? "text-destructive" : "text-foreground",
        )}
      >
        {value}
      </div>
      <p className="mt-1 text-xs text-muted-foreground">{sub}</p>
    </Card>
  );
}

export function Results({ comparison, grossRevenue, expenses, fiscalBasis }: Props) {
  const { ccpc, psb } = comparison;
  const sbdRate = ccpcSbdRate(fiscalBasis);

  const taxChartData = [
    { name: "Standard CCPC", tax: Math.round(ccpc.corporateTax), fill: "hsl(var(--chart-3))" },
    { name: "Reclassified PSB", tax: Math.round(psb.corporateTax), fill: "hsl(var(--destructive))" },
  ];

  const breakdownRows = [
    {
      label: "Gross revenue",
      ccpc: cad(grossRevenue),
      psb: cad(grossRevenue),
    },
    {
      label: "Deductible expenses",
      ccpc: `– ${cad(ccpc.deductibleExpenses)}`,
      psb: `– ${cad(psb.deductibleExpenses)}`,
      psbBad: psb.disallowedExpenses > 0,
    },
    {
      label: "Disallowed expenses",
      ccpc: cad(0),
      psb: cad(psb.disallowedExpenses),
      psbBad: psb.disallowedExpenses > 0,
    },
    {
      label: "Taxable income",
      ccpc: cad(ccpc.taxableIncome),
      psb: cad(psb.taxableIncome),
      bold: true,
    },
    {
      label: "Effective corporate tax rate",
      ccpc: ccpc.taxableIncome > ccpc.deductibleExpenses || ccpc.taxableIncome > 0 ? pct(ccpc.taxRate * 100) : pct(sbdRate * 100),
      psb: pct(RATES.psbCombined * 100),
      psbBad: true,
    },
    {
      label: "Corporate tax payable",
      ccpc: cad(ccpc.corporateTax),
      psb: cad(psb.corporateTax),
      bold: true,
      psbBad: true,
    },
    {
      label: "Retained after corporate tax",
      ccpc: cad(ccpc.afterTaxRetained),
      psb: cad(psb.afterTaxRetained),
      bold: true,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Headline delta */}
      <Card className="overflow-hidden p-0">
        <div className="grid gap-px bg-border sm:grid-cols-3">
          <div className="bg-card p-6 text-center">
            <p className="text-sm font-medium text-muted-foreground">Standard CCPC tax</p>
            <p className="mt-1 text-2xl font-bold tabular-nums text-chart-3">{cad(ccpc.corporateTax)}</p>
            <p className="text-xs text-muted-foreground">{pct(ccpc.effectiveRateOnRevenue * 100)} of revenue</p>
          </div>
          <div className="flex items-center justify-center bg-card p-6 text-center">
            <div>
              <ArrowRight className="mx-auto h-5 w-5 text-muted-foreground" />
              <p className="mt-1 text-2xl font-bold tabular-nums text-destructive" data-testid="text-extra-tax">
                +{cad(comparison.extraTax)}
              </p>
              <p className="text-xs text-muted-foreground">extra tax if PSB</p>
            </div>
          </div>
          <div className="bg-card p-6 text-center">
            <p className="text-sm font-medium text-muted-foreground">PSB tax</p>
            <p className="mt-1 text-2xl font-bold tabular-nums text-destructive">{cad(psb.corporateTax)}</p>
            <p className="text-xs text-muted-foreground">{pct(psb.effectiveRateOnRevenue * 100)} of revenue</p>
          </div>
        </div>
      </Card>

      {/* Stat cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          icon={Percent}
          label="Effective rate increase"
          value={`+${comparison.effectiveRateDeltaPts.toFixed(1)} pts`}
          sub="On gross revenue, CCPC → PSB"
          tone="bad"
        />
        <StatCard
          icon={TrendingUp}
          label="Statutory rate jump"
          value={`${pct(sbdRate * 100)} → ${pct(RATES.psbCombined * 100)}`}
          sub="SBD rate vs. full PSB rate (44.5%)"
          tone="bad"
        />
        <StatCard
          icon={Receipt}
          label="Deductions lost"
          value={cad(comparison.lostDeductions)}
          sub="Disallowed under s.18(1)(p)"
          tone="bad"
        />
        <StatCard
          icon={Wallet}
          label="Retained income lost"
          value={cad(ccpc.afterTaxRetained - psb.afterTaxRetained)}
          sub="Less cash kept in the corporation"
          tone="bad"
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-5">
        {/* Breakdown table */}
        <Card className="overflow-hidden p-0 lg:col-span-3">
          <div className="border-b border-card-border px-5 py-4">
            <h3 className="text-lg font-semibold">Side-by-side breakdown</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border text-left text-xs uppercase tracking-wide text-muted-foreground">
                  <th className="px-5 py-3 font-medium">Line item</th>
                  <th className="px-5 py-3 text-right font-medium">Standard CCPC</th>
                  <th className="px-5 py-3 text-right font-medium">PSB</th>
                </tr>
              </thead>
              <tbody>
                {breakdownRows.map((r) => (
                  <tr key={r.label} className="border-b border-border last:border-0">
                    <td className={cn("px-5 py-3", r.bold && "font-semibold")}>{r.label}</td>
                    <td className={cn("px-5 py-3 text-right tabular-nums", r.bold && "font-semibold")}>
                      {r.ccpc}
                    </td>
                    <td
                      className={cn(
                        "px-5 py-3 text-right tabular-nums",
                        r.bold && "font-semibold",
                        r.psbBad && "text-destructive",
                      )}
                    >
                      {r.psb}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        {/* Tax bar chart */}
        <Card className="p-5 lg:col-span-2">
          <h3 className="text-lg font-semibold">Corporate tax payable</h3>
          <div className="mt-4 h-[260px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={taxChartData} margin={{ top: 24, right: 8, left: 8, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
                <XAxis
                  dataKey="name"
                  tick={{ fontSize: 12, fill: "hsl(var(--muted-foreground))" }}
                  axisLine={{ stroke: "hsl(var(--border))" }}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }}
                  tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`}
                  axisLine={false}
                  tickLine={false}
                  width={44}
                />
                <RTooltip
                  cursor={{ fill: "hsl(var(--muted))" }}
                  contentStyle={{
                    background: "hsl(var(--popover))",
                    border: "1px solid hsl(var(--border))",
                    borderRadius: 8,
                    fontSize: 13,
                    color: "hsl(var(--popover-foreground))",
                  }}
                  formatter={(v: number) => [cad(v), "Tax"]}
                />
                <Bar dataKey="tax" radius={[6, 6, 0, 0]}>
                  {taxChartData.map((d, i) => (
                    <Cell key={i} fill={d.fill} />
                  ))}
                  <LabelList
                    dataKey="tax"
                    position="top"
                    formatter={(v: number) => cad(v)}
                    style={{ fontSize: 12, fontWeight: 600, fill: "hsl(var(--foreground))" }}
                  />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      {/* Deduction limits detail */}
      <Card className="overflow-hidden p-0">
        <div className="border-b border-card-border px-5 py-4">
          <h3 className="text-lg font-semibold">Deduction limits: PSB vs. active business income</h3>
          <p className="mt-1 text-sm text-muted-foreground">
            A PSB may only deduct the narrow set of outlays permitted by Income Tax Act
            s.&nbsp;18(1)(p) — essentially salary/benefits paid to the incorporated employee,
            legal fees to collect receivables, and certain selling commissions. Everything
            else an ordinary CCPC deducts is disallowed.
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border text-left text-xs uppercase tracking-wide text-muted-foreground">
                <th className="px-5 py-3 font-medium">Expense category</th>
                <th className="px-5 py-3 text-center font-medium">CCPC</th>
                <th className="px-5 py-3 text-center font-medium">PSB</th>
                <th className="px-5 py-3 text-right font-medium">Your amount</th>
              </tr>
            </thead>
            <tbody>
              {EXPENSE_CATEGORIES.map((c) => {
                const amt = Number(expenses[c.key]) || 0;
                return (
                  <tr key={c.key} className="border-b border-border last:border-0">
                    <td className="px-5 py-2.5">{c.label}</td>
                    <td className="px-5 py-2.5 text-center text-chart-3">✓</td>
                    <td className={cn("px-5 py-2.5 text-center", c.psbDeductible ? "text-chart-3" : "text-destructive")}>
                      {c.psbDeductible ? "✓" : "✕"}
                    </td>
                    <td
                      className={cn(
                        "px-5 py-2.5 text-right tabular-nums",
                        !c.psbDeductible && amt > 0 && "text-destructive font-medium",
                      )}
                    >
                      {amt > 0 ? cad(amt) : "—"}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
