import { useState } from "react";
import "./App.css";
import { Routes, Route } from "react-router-dom";
import Login from "../src/pages/login";
import Dashboard from "./pages/dashboard/dashboard_base";

function App() {
  const [count, setCount] = useState(0);

  return (
    <Routes>
      <Route path="/" element={<Login />} />
      <Route path="/dashboard" element={<Dashboard />} />
    </Routes>
  );
}

export default App;
