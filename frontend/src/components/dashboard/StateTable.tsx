import { useMemo, useState } from "react";
import { useApi } from "../../hooks/useApi";
import { useFilterContext } from "../../context/FilterContext";
import Loading from "../common/Loading";
import ErrorState from "../common/ErrorState";
import EmptyState from "../common/EmptyState";

type StateRow = { code: string; name: string; electricity_access_pct: number | null; grid_supply_reliability_pct: number | null; clean_cooking_access_pct: number | null; data_status: string };

export default function StateTable() {
  const { year, searchText, accessRange, selectedStateCode, setSelectedStateCode } = useFilterContext();
  const states = useApi<StateRow[]>(`/api/states?year=${year}&min=${accessRange[0]}&max=${accessRange[1]}`);
  const [sortKey, setSortKey] = useState<keyof StateRow>("name");
  const [ascending, setAscending] = useState(true);
  const rows = useMemo(() => (states.data ?? []).filter((row) => row.name.toLowerCase().includes(searchText.toLowerCase())).sort((a, b) => {
    const left = a[sortKey] ?? "";
    const right = b[sortKey] ?? "";
    const result = typeof left === "number" && typeof right === "number" ? left - right : String(left).localeCompare(String(right));
    return ascending ? result : -result;
  }), [states.data, searchText, sortKey, ascending]);
  function sortBy(key: keyof StateRow) { if (sortKey === key) setAscending((value) => !value); else { setSortKey(key); setAscending(true); } }
  if (states.loading) return <Loading />;
  if (states.error) return <ErrorState message="State table could not be loaded." onRetry={states.retry} />;
  if (rows.length === 0) return <EmptyState message="No states match the current filters." />;
  return <section className="dashboard-card table-card" aria-labelledby="state-table-heading">
    <h2 id="state-table-heading">State data</h2>
    <div className="table-scroll"><table><caption className="sr-only">State indicators for {year}</caption><thead><tr>
      {([["name", "State"], ["electricity_access_pct", "Electricity access"], ["grid_supply_reliability_pct", "Grid reliability"], ["clean_cooking_access_pct", "Clean cooking"]] as const).map(([key, label]) => <th key={key} scope="col"><button type="button" onClick={() => sortBy(key)}>{label}{sortKey === key ? (ascending ? " ↑" : " ↓") : ""}</button></th>)}
      <th scope="col">Data status</th>
    </tr></thead><tbody>{rows.map((row) => <tr key={row.code} className={selectedStateCode === row.code ? "selected-row" : ""} onClick={() => setSelectedStateCode(row.code)}>
      <th scope="row"><button type="button" onClick={() => setSelectedStateCode(row.code)}>{row.name}</button></th><td>{row.electricity_access_pct ?? "—"}%</td><td>{row.grid_supply_reliability_pct ?? "—"}%</td><td>{row.clean_cooking_access_pct ?? "—"}%</td><td>{row.data_status}</td>
    </tr>)}</tbody></table></div>
  </section>;
}
