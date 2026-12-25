import { BarChart, Bar, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { useApi } from "../../hooks/useApi";
import { useFilterContext } from "../../context/FilterContext";
import Loading from "../common/Loading";
import ErrorState from "../common/ErrorState";
import EmptyState from "../common/EmptyState";

type StateItem = {
  code: string;
  name: string;
  electricity_access_pct: number | null;
  grid_supply_reliability_pct: number | null;
  clean_cooking_access_pct: number | null;
};

export default function CompareChart() {
  const { compareList, year } = useFilterContext();
  const states = useApi<StateItem[]>(`/api/states?year=${year}`);
  const selected = (states.data ?? []).filter((state) => compareList.includes(state.code));
  const data = selected.map((state) => ({
    state: state.name,
    electricityAccess: state.electricity_access_pct,
    gridReliability: state.grid_supply_reliability_pct,
    cleanCooking: state.clean_cooking_access_pct,
  }));

  if (states.loading) return <Loading />;
  if (states.error) return <ErrorState message="Comparison data could not be loaded." onRetry={states.retry} />;
  if (selected.length === 0) return <section className="dashboard-card compare-card" aria-labelledby="compare-heading"><h2 id="compare-heading">Compare states</h2><EmptyState message="Select one or more states above to compare their percentage indicators." /></section>;

  return <section className="dashboard-card compare-card" aria-labelledby="compare-heading">
    <h2 id="compare-heading">Compare states ({year})</h2>
    <div style={{ width: "100%", height: 360 }}>
      <ResponsiveContainer>
        <BarChart data={data} margin={{ top: 16, right: 20, left: 0, bottom: 8 }}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="state" tick={{ fontSize: 12 }} />
          <YAxis domain={[0, 100]} unit="%" />
          <Tooltip formatter={(value) => [`${value}%`, ""]} />
          <Legend />
          <Bar dataKey="electricityAccess" name="Electricity access" fill="var(--color-5)" />
          <Bar dataKey="gridReliability" name="Grid reliability" fill="var(--color-3)" />
          <Bar dataKey="cleanCooking" name="Clean cooking" fill="var(--color-2)" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  </section>;
}
