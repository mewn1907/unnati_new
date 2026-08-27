import { useEffect } from "react";
import { Navigate, Route, Routes, useLocation } from "react-router-dom";

import Layout from "@/components/Layout";
import AnalysisPage from "@/pages/AnalysisPage";
import ChatPage from "@/pages/ChatPage";
import DriverHomePage from "@/pages/DriverHomePage";
import DriverNetworkPage from "@/pages/DriverNetworkPage";
import FindLoadsPage from "@/pages/FindLoadsPage";
import LandingPage from "@/pages/LandingPage";
import LoadAnalysisPage from "@/pages/LoadAnalysisPage";
import LoadResultsPage from "@/pages/LoadResultsPage";
import NetworkPage from "@/pages/NetworkPage";
import RecommendationPage from "@/pages/RecommendationPage";
import SellPage from "@/pages/SellPage";
import WelcomePage from "@/pages/WelcomePage";
import { getRole } from "@/services/role";

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [pathname]);
  return null;
}

/** First-time visitors must pick a role before entering either experience. */
function RoleGate() {
  const { pathname } = useLocation();
  if (!getRole() && pathname !== "/welcome") {
    return <Navigate to="/welcome" replace />;
  }
  return null;
}

export default function App() {
  return (
    <>
      <ScrollToTop />
      <RoleGate />
      <Routes>
      <Route element={<Layout />}>
        <Route path="/welcome" element={<WelcomePage />} />
        <Route path="/" element={<LandingPage />} />
        <Route path="/driver" element={<DriverHomePage />} />
        <Route path="/find-loads" element={<FindLoadsPage />} />
        <Route path="/load-analysis" element={<LoadAnalysisPage />} />
        <Route path="/load-results" element={<LoadResultsPage />} />
        <Route path="/sell" element={<SellPage />} />
        <Route path="/analysis/:listingId" element={<AnalysisPage />} />
        <Route path="/recommendation/:listingId" element={<RecommendationPage />} />
        <Route path="/network" element={getRole() === "driver" ? <DriverNetworkPage /> : <NetworkPage />} />
        <Route path="/chat" element={<ChatPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
      </Routes>
    </>
  );
}
