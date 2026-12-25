import { useFilterContext } from "../../context/FilterContext";

const ranges = [
  ["0–19", "#ffffcc"],
  ["20–39", "#a1dab4"],
  ["40–59", "#41b6c4"],
  ["60–79", "#2c7fb8"],
  ["80–100", "#253494"],
] as const;

export default function MapLegend() {
  const { metric, metrics } = useFilterContext();
  const label = metrics.find((item) => item.key === metric)?.label ?? metric;
  return <div className="map-legend" aria-label={`Legend for ${label}`}>
    <strong>{label}</strong>
    {ranges.map(([range, color]) => <div className="legend-item" key={range}><span style={{ backgroundColor: color }} aria-hidden="true" /> {range}%</div>)}
    <small>Demo data — not official statistics</small>
  </div>;
}
