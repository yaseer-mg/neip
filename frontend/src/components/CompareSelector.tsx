import { useApi } from "../hooks/useApi";
import { useFilterContext } from "../context/FilterContext";
import ErrorState from "./common/ErrorState";

type StateItem = { code: string; name: string };

export default function CompareSelector() {
  const { compareList, setCompareList, year } = useFilterContext();
  const states = useApi<StateItem[]>(`/api/states?year=${year}`);
  function toggle(code: string) {
    if (compareList.includes(code)) setCompareList(compareList.filter((item) => item !== code));
    else if (compareList.length < 5) setCompareList([...compareList, code]);
  }
  return (
    <fieldset style={{ margin: "1rem 0" }}>
      <legend>Compare states (up to 5)</legend>
      {states.data?.map((state) => <label key={state.code} style={{ display: "inline-block", marginRight: "0.75rem" }}>
        <input type="checkbox" checked={compareList.includes(state.code)} onChange={() => toggle(state.code)} /> {state.name}
      </label>)}
      {states.loading && <small>Loading states…</small>}
      {states.error && <ErrorState message="State options could not be loaded." onRetry={states.retry} />}
    </fieldset>
  );
}
