import { FACTORS, type RiskResult } from "@/lib/taxData";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

const BAND_STYLES: Record<RiskResult["band"], { text: string; bg: string; ring: string; desc: string }> = {
  Unassessed: {
    text: "text-muted-foreground",
    bg: "bg-muted-foreground",
    ring: "stroke-muted",
    desc: "Answer the factors below to estimate your PSB reclassification risk. Each choice shifts the score toward employee-like (higher risk) or independent business (lower risk).",
  },
  Low: {
    text: "text-chart-3",
    bg: "bg-chart-3",
    ring: "stroke-chart-3",
    desc: "Your facts mostly resemble an independent business. PSB reclassification looks unlikely on these answers — but keep documentation strong.",
  },
  Moderate: {
    text: "text-chart-4",
    bg: "bg-chart-4",
    ring: "stroke-chart-4",
    desc: "Mixed signals. Some factors look employee-like. Tighten the weak factors below and keep evidence of business independence.",
  },
  Elevated: {
    text: "text-chart-4",
    bg: "bg-chart-4",
    ring: "stroke-chart-4",
    desc: "Several factors point toward employment. There is real exposure to a PSB assessment. Consider restructuring the engagement and consult a tax advisor.",
  },
  High: {
    text: "text-destructive",
    bg: "bg-destructive",
    ring: "stroke-destructive",
    desc: "Your facts strongly resemble employment. This is the classic PSB fact pattern (single client, client control, no real risk). Professional tax advice is strongly recommended.",
  },
};

function Gauge({ score, result }: { score: number; result: RiskResult }) {
  const r = 54;
  const circ = 2 * Math.PI * r;
  const offset = circ * (1 - score / 100);
  const style = BAND_STYLES[result.band];
  return (
    <div className="relative h-40 w-40 shrink-0">
      <svg viewBox="0 0 128 128" className="h-full w-full -rotate-90">
        <circle cx="64" cy="64" r={r} fill="none" strokeWidth="12" className="stroke-muted" />
        <circle
          cx="64"
          cy="64"
          r={r}
          fill="none"
          strokeWidth="12"
          strokeLinecap="round"
          strokeDasharray={circ}
          strokeDashoffset={offset}
          className={cn("transition-all duration-700", style.ring)}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className={cn("text-4xl font-bold tabular-nums", style.text)}>{score}</span>
        <span className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
          PSB risk
        </span>
      </div>
    </div>
  );
}

export function RiskSummary({ result }: { result: RiskResult }) {
  const style = BAND_STYLES[result.band];
  return (
    <Card className="p-6" data-testid="card-risk-summary">
      <div className="flex flex-col items-center gap-6 sm:flex-row sm:items-start">
        <Gauge score={result.score} result={result} />
        <div className="flex-1">
          <div className="flex items-center gap-3">
            <span className={cn("inline-flex items-center rounded-full px-3 py-1 text-sm font-semibold text-white", style.bg)}>
              {result.band === "Unassessed" ? "Not assessed yet" : `${result.band} risk`}
            </span>
            <span className="text-sm text-muted-foreground" data-testid="text-answered-count">
              {result.answeredCount} / {result.totalCount} factors answered
            </span>
          </div>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{style.desc}</p>

          <div className="mt-5 space-y-3">
            {FACTORS.map((f) => {
              const fs = result.factorScores[f.key];
              const started = fs.answered > 0;
              const employeeLeaning = fs.pct >= 55;
              const leanLabel = !started
                ? "not answered"
                : fs.pct >= 55
                  ? "leans employee"
                  : fs.pct <= 45
                    ? "leans business"
                    : "neutral";
              return (
                <div key={f.key}>
                  <div className="mb-1 flex items-center justify-between text-sm">
                    <span className="font-medium">{f.label}</span>
                    <span className="text-xs text-muted-foreground">
                      {fs.answered}/{fs.total} · {leanLabel}
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
                    <div
                      className={cn(
                        "h-full rounded-full transition-all duration-500",
                        employeeLeaning ? "bg-destructive" : fs.pct <= 45 ? "bg-chart-3" : "bg-chart-4",
                      )}
                      style={{ width: started ? `${fs.pct}%` : "0%" }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </Card>
  );
}
