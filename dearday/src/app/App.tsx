
import { useEffect } from "react";
import {
  BrowserRouter,
  Routes,
  Route,
} from "react-router-dom";

import "../styles/globals.css";

import PageTransition from "./PageTransition";

import LandingPage from "../pages/LandingPage";
import AuthPage from "../pages/AuthPage";
import DashboardPage from "../pages/DashboardPage";
import JournalPage from "../pages/JournalPage";
import Calendar from "../pages/Calendar.jsx";
import Insights from "../pages/Insights.jsx";
import SettingsPage from "../pages/SettingsPage";

import { startUsageTracking } from "../utils/usageTracker";

function App() {
  useEffect(() => {
    const stopTracking = startUsageTracking();

    return () => {
      stopTracking?.();
    };
  }, []);

  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/"
          element={
            <PageTransition>
              <LandingPage />
            </PageTransition>
          }
        />

        <Route
          path="/login"
          element={
            <PageTransition>
              <AuthPage mode="login" />
            </PageTransition>
          }
        />

        <Route
          path="/signup"
          element={
            <PageTransition>
              <AuthPage mode="signup" />
            </PageTransition>
          }
        />

        <Route
          path="/dashboard"
          element={
            <PageTransition>
              <DashboardPage />
            </PageTransition>
          }
        />

        <Route
          path="/journal"
          element={
            <PageTransition>
              <JournalPage />
            </PageTransition>
          }
        />

        <Route
          path="/calendar"
          element={
            <PageTransition>
              <Calendar />
            </PageTransition>
          }
        />

        <Route
          path="/insights"
          element={
            <PageTransition>
              <Insights />
            </PageTransition>
          }
        />

        <Route
          path="/settings"
          element={
            <PageTransition>
              <SettingsPage />
            </PageTransition>
          }
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
