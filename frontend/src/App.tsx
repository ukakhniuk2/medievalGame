import React, { useEffect, useState } from "react";
import { Routes, Route, useNavigate } from "react-router-dom";
import Map from "./pages/Map";

const Home: React.FC = () => {
  const [status, setStatus] = useState<string>("loading...");
  const navigate = useNavigate();

  useEffect(() => {
    fetch("http://localhost:8000/api/ping")
      .then(res => res.json())
      .then(data => setStatus(data.status))
      .catch(() => setStatus("backend unreachable"));
  }, []);

  return (
    <div style={{ padding: 20 }}>
      <h1>Feudal Game Frontend (TS)</h1>
      <p>Backend status: {status}</p>
      <button onClick={() => navigate("/map")}>Open Map</button>
    </div>
  );
};

function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/map" element={<Map size={100} />} />
    </Routes>
  );
}

export default App;
