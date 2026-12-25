import { useFilterContext } from "../context/FilterContext";

export default function AccessRange() {
  const { accessRange, setAccessRange } = useFilterContext();
  return (
    <fieldset style={{ margin: "1rem 0" }}>
      <legend>Electricity access range (%)</legend>
      <label>Minimum <input type="number" min="0" max="100" value={accessRange[0]} onChange={(e) => setAccessRange([Number(e.target.value), accessRange[1]])} /></label>{" "}
      <label>Maximum <input type="number" min="0" max="100" value={accessRange[1]} onChange={(e) => setAccessRange([accessRange[0], Number(e.target.value)])} /></label>
    </fieldset>
  );
}
