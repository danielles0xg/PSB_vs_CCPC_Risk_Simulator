import { useMemo, useState } from "react";
import { Checklist } from "@/components/Checklist";
import { RiskSummary } from "@/components/RiskSummary";
import { Calculator } from "@/components/Calculator";
import { Results } from "@/components/Results";
import { ThemeToggle } from "@/components/ThemeToggle";
import { Logo } from "@/components/Logo";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import {
  computeRisk,
  computeComparison,
  SOURCES,
  type FiscalYearBasis,
} from "@/lib/taxData";
import { AlertTriangle, ClipboardCheck, Calculator as CalcIcon, BarChart3, ExternalLink, RotateCcw } from "lucide-react";

const DEFAULT_EXPENSES: Record<string, number> = {
  salary: 90000,
  benefits: 8000,
  homeOffice: 6000,
  equipment: 5000,
  software: 4800,
  supplies: 1500,
  professional: 3500,
  advertising: 2000,
  travel: 3000,
  meals: 1500,
  training: 2500,
  insurance: 2000,
  interest: 800,
};

export default function Home() {
  const [tab, setTab] = useState("checklist");
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [grossRevenue, setGrossRevenue] = useState(180000);
  const [expenses, setExpenses] = useState<Record<string, number>>(DEFAULT_EXPENSES);
  const [fiscalBasis, setFiscalBasis] = useState<FiscalYearBasis>("pre");

  const risk = useMemo(() => computeRisk(answers), [answers]);
  const comparison = useMemo(
    () => computeComparison({ grossRevenue, expenses, fiscalBasis }),
    [grossRevenue, expenses, fiscalBasis],
  );

  const reset = () => {
    setAnswers({});
    setGrossRevenue(180000);
    setExpenses(DEFAULT_EXPENSES);
    setFiscalBasis("pre");
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-border bg-background/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <Logo className="h-8 w-8 text-primary" />
            <div>
              <h1 className="text-base font-bold leading-tight sm:text-lg">PSB vs CCPC Risk Simulator</h1>
              <p className="text-xs text-muted-foreground">Quebec gig-contract edition · 2026 rates</p>
            </div>
          </div>
          <div className="flex items-center gap-1">
            <Button variant="ghost" size="sm" onClick={reset} data-testid="button-reset" className="gap-1.5">
              <RotateCcw className="h-4 w-4" />
              <span className="hidden sm:inline">Reset</span>
            </Button>
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
        {/* Intro */}
        <div className="mb-6 rounded-lg border border-primary/30 bg-accent/50 p-5">
          <p className="text-sm leading-relaxed text-foreground/90">
            If you incorporate and effectively work like an employee of a single client, the
            CRA and Revenu Québec can reclassify your corporation as a{" "}
            <strong>Personal Services Business (PSB)</strong>. That strips the Small Business
            Deduction, pushes your combined corporate rate to <strong>44.5%</strong>, and limits
            deductions to a narrow list under Income Tax Act s.&nbsp;18(1)(p). Work through the
            checklist, enter your numbers, then review the impact.
          </p>
        </div>

        <Tabs value={tab} onValueChange={setTab}>
          <TabsList className="mb-6 grid w-full grid-cols-3">
            <TabsTrigger value="checklist" data-testid="tab-checklist" className="gap-1.5">
              <ClipboardCheck className="h-4 w-4" />
              <span className="hidden sm:inline">1. Risk checklist</span>
              <span className="sm:hidden">Risk</span>
            </TabsTrigger>
            <TabsTrigger value="calculator" data-testid="tab-calculator" className="gap-1.5">
              <CalcIcon className="h-4 w-4" />
              <span className="hidden sm:inline">2. Your numbers</span>
              <span className="sm:hidden">Numbers</span>
            </TabsTrigger>
            <TabsTrigger value="results" data-testid="tab-results" className="gap-1.5">
              <BarChart3 className="h-4 w-4" />
              <span className="hidden sm:inline">3. Impact</span>
              <span className="sm:hidden">Impact</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="checklist" className="space-y-6">
            <RiskSummary result={risk} />
            <Checklist
              answers={answers}
              onChange={(id, value) => setAnswers((prev) => ({ ...prev, [id]: value }))}
            />
            <div className="flex justify-end">
              <Button onClick={() => setTab("calculator")} data-testid="button-next-calculator">
                Continue to your numbers
              </Button>
            </div>
          </TabsContent>

          <TabsContent value="calculator" className="space-y-6">
            <Calculator
              grossRevenue={grossRevenue}
              expenses={expenses}
              fiscalBasis={fiscalBasis}
              onRevenue={setGrossRevenue}
              onExpense={(key, n) => setExpenses((prev) => ({ ...prev, [key]: n }))}
              onBasis={setFiscalBasis}
            />
            <div className="flex justify-end">
              <Button onClick={() => setTab("results")} data-testid="button-next-results">
                See the tax impact
              </Button>
            </div>
          </TabsContent>

          <TabsContent value="results" className="space-y-6">
            <Results
              comparison={comparison}
              grossRevenue={grossRevenue}
              expenses={expenses}
              fiscalBasis={fiscalBasis}
            />
            <div className="rounded-lg border border-border bg-muted/40 p-4">
              <p className="text-sm font-medium">How your risk profile relates to this</p>
              <p className="mt-1 text-sm text-muted-foreground">
                These tax figures show what is at stake <em>if</em> a PSB assessment lands. Your
                current checklist score is{" "}
                <strong>
                  {risk.band === "Unassessed"
                    ? "not assessed yet — complete the checklist in step 1"
                    : `${risk.score}/100 (${risk.band} risk)`}
                </strong>
                . The higher that score, the more likely the PSB column becomes your reality.
              </p>
            </div>
          </TabsContent>
        </Tabs>

        {/* Disclaimer + sources */}
        <footer className="mt-10 space-y-4 border-t border-border pt-6">
          <div className="flex gap-3 rounded-lg border border-chart-4/40 bg-chart-4/10 p-4">
            <AlertTriangle className="h-5 w-5 shrink-0 text-chart-4" />
            <p className="text-xs leading-relaxed text-muted-foreground">
              <strong className="text-foreground">Educational estimate only — not tax or legal advice.</strong>{" "}
              This tool models 2026 Quebec corporate tax outcomes using published statutory rates and
              the s.&nbsp;18(1)(p) deduction restrictions. It simplifies real tax mechanics (e.g.
              personal salary/dividend integration, QPP, passive-income SBD grind, associated
              corporations, and provincial nuances) and the PSB determination is ultimately a
              fact-specific legal test. Consult a qualified Quebec tax professional before acting.
            </p>
          </div>
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Sources</p>
            <ul className="mt-2 grid gap-1.5 sm:grid-cols-2">
              {SOURCES.map((s) => (
                <li key={s.url}>
                  <a
                    href={s.url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-start gap-1 text-xs text-primary hover:underline"
                    data-testid={`link-source-${s.url}`}
                  >
                    <ExternalLink className="mt-0.5 h-3 w-3 shrink-0" />
                    <span>{s.label}</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </footer>
      </main>
    </div>
  );
}
