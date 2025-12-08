import { useEffect, useState } from "react";

function App() {
  const [status, setStatus] = useState<string>("loading...");

  useEffect(() => {
    fetch("http://localhost:8000/api/ping")
      .then(res => res.json())
      .then(data => setStatus(data.status))
      .catch(() => setStatus("backend unreachable"));
  }, []);

  return (
    <div style={{ padding: 20 }}>
      <h1>MedGame Frontend (TS)</h1>
      <p>Backend status: {status}</p>
    </div>
  );
}

export default App;
