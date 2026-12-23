import { useEffect, useState } from "react";
import { getJSON } from "./api/client";
import type { HealthResponse } from "./types/api";

function App() {
  const [health, setHealth] = useState<HealthResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getJSON<HealthResponse>("/health")
      .then(setHealth)
      .catch((err: unknown) => {
        const message = err instanceof Error ? err.message : "Unknown error";
        setError(message);
      });
  }, []);

  return (
    <main style={{ fontFamily: "system-ui, sans-serif", padding: "2rem" }}>
      <h1>NEIP</h1>
      <p>Nigeria Energy Intelligence Platform (demo)</p>
      <p>API: {health ? health.status : error ? `error (${error})` : "loading..."}</p>
    </main>
  );
}

export default App;
