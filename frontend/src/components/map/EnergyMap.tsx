import { CircleMarker, MapContainer, TileLayer, Popup } from "react-leaflet";
import { useApi } from "../../hooks/useApi";
import { useFilterContext } from "../../context/FilterContext";
import Loading from "../common/Loading";
import ErrorState from "../common/ErrorState";
import MapLegend from "./MapLegend";

type StateFeature = {
  type: "Feature";
  geometry: { type: "Point"; coordinates: [number, number] };
  properties: {
    code: string;
    name: string;
    population_millions: number | null;
    data_status: string;
    [key: string]: string | number | null;
  };
};
type StateCollection = { type: "FeatureCollection"; features: StateFeature[] };

function markerColor(value: number | null): string {
  if (value === null || Number.isNaN(value)) return "#9aa5b1";
  if (value < 20) return "#ffffcc";
  if (value < 40) return "#a1dab4";
  if (value < 60) return "#41b6c4";
  if (value < 80) return "#2c7fb8";
  return "#253494";
}

function markerRadius(population: number | null): number {
  if (!population || population <= 0) return 6;
  return Math.max(6, Math.min(18, 5 + Math.sqrt(population) * 2));
}

export default function EnergyMap() {
  const { metric, year } = useFilterContext();
  const states = useApi<StateCollection>(`/api/geo/states?year=${year}`);
  const features = states.data?.features ?? [];
  if (states.loading) return <Loading />;
  if (states.error) return <ErrorState message="Map data could not be loaded." onRetry={states.retry} />;
  return (
    <section className="map-card" aria-labelledby="map-heading">
      <div className="map-card-heading"><div><span className="eyebrow">Geographic view</span><h2 id="map-heading">Nigeria energy access map</h2></div><span className="map-count">{features.length} states</span></div>
      <div className="energy-map" role="region" aria-label="OpenStreetMap map of Nigeria">
        <MapContainer center={[9.08, 8.68]} zoom={6} scrollWheelZoom className="leaflet-map">
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; CARTO'
            url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
            subdomains="abcd"
          />
          {features.map((feature) => {
            const [longitude, latitude] = feature.geometry.coordinates;
            const value = feature.properties[metric];
            const numericValue = typeof value === "number" ? value : null;
            return <CircleMarker key={feature.properties.code} center={[latitude, longitude]} radius={markerRadius(feature.properties.population_millions)} pathOptions={{ color: markerColor(numericValue), fillColor: markerColor(numericValue), fillOpacity: 0.75 }}>
              <Popup><strong>{feature.properties.name}</strong><br />{metric}: {numericValue ?? "No data"}<br />Status: {feature.properties.data_status}</Popup>
            </CircleMarker>;
          })}
          {features.length === 0 && <div className="map-empty">No state locations are available for this year.</div>}
        </MapContainer>
        <MapLegend />
      </div>
    </section>
  );
}
