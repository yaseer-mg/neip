import { useMemo, useState } from "react";
import { BarChart, Bar, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis, Cell } from "recharts";
import { useApi } from "../../hooks/useApi";
import { useFilterContext } from "../../context/FilterContext";
import Loading from "../common/Loading";
import ErrorState from "../common/ErrorState";
import type { RankingResponse } from "../../types/api";

type View = "all" | "top" | "bottom";

function colorFor(value: number): string {
  if (value < 20) return "var(--color-1)";
  if (value < 40) return "var(--color-2)";
  if (value < 60) return "var(--color-3)";
  if (value < 80) return "var(--color-4)";
  return "var(--color-5)";
}

export default function RankingChart() {
  const { metric, year, selectedStateCode, setSelectedStateCode, metrics } = useFilterContext();
  const [view, setView] = useState<View>("all");
  const ranking = useApi<RankingResponse>(`/api/indicators/ranking?metric=${encodeURIComponent(metric)}&year=${year}&order=desc&limit=37`);
  const metricLabel = metrics.find((item) => item.key === metric)?.label ?? metric;
  const items = useMemo(() => {
    const rows = ranking.data?.items ?? [];
    if (view === "top") return rows.slice(0, 10);
    if (view === "bottom") return [...rows].reverse().slice(0, 10).reverse();
    return rows;
  }, [ranking.data, view]);

  if (ranking.loading) return <Loading />;
  if (ranking.error) return <ErrorState message="Ranking data could not be loaded." onRetry={ranking.retry} />;
  return <section aria-labelledby="ranking-heading">
    <div className="chart-heading">
      <div><h2 id="ranking-heading">State ranking</h2><p>{metricLabel} · {year}</p></div>
      <div className="chart-toggle" role="group" aria-label="Ranking range">
        {(["all", "top", "bottom"] as View[]).map((option) => <button key={option} type="button" className={view === option ? "active" : ""} onClick={() => setView(option)}>{option === "all" ? "All" : option === "top" ? "Top 10" : "Bottom 10"}</button>)}
      </div>
    </div>
    <div className="chart-scroll" style={{ height: Math.max(300, items.length * 30) }}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={items} layout="vertical" margin={{ left: 20, right: 20 }} onClick={(state) => {
          const clicked = state as { activePayload?: Array<{ payload?: { code?: unknown } }> } | undefined;
          const code = clicked?.activePayload?.[0]?.payload?.code;
          if (typeof code === "string") setSelectedStateCode(code);
        }}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis type="number" domain={[0, "auto"]} />
          <YAxis type="category" dataKey="state" width={100} tick={{ fontSize: 12 }} />
          <Tooltip formatter={(value) => [`${value} ${metrics.find((item) => item.key === metric)?.unit ?? ""}`, metricLabel]} />
          <Bar dataKey="value" name={metricLabel} isAnimationActive={false}>
            {items.map((item) => <Cell key={item.code} fill={item.code === selectedStateCode ? "#111827" : colorFor(item.value)} />)}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  </section>;
}
