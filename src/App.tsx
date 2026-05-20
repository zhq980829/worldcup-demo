import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import PhoneFrame from "@/components/PhoneFrame";
import Cover from "@/pages/Cover";
import Home from "@/pages/Home.tsx";
import WorldCup from "@/pages/WorldCup.tsx";

export default function App() {
  return (
    <Router>
      <PhoneFrame>
        <Routes>
          <Route path="/" element={<Cover />} />
          <Route path="/worldcup" element={<WorldCup />} />
          <Route path="/chat" element={<Home />} />
          <Route path="*" element={<Cover />} />
        </Routes>
      </PhoneFrame>
    </Router>
  );
}
