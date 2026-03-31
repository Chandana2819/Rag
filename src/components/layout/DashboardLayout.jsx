import React from "react";
import { Outlet } from "react-router-dom";
import Sidebar from "./Sidebar";
import Header  from "./Header";
import { ThemeProvider, useTheme } from "./Themecontext";

function Layout() {
  const { isDark } = useTheme();
  return (
    <div style={{
      display: "flex", minHeight: "100vh",
      background: isDark ? "#0a0a0f" : "#f1f5f9",
      color: isDark ? "rgba(255,255,255,0.4)" : "#6b7280",
      fontFamily: "'DM Sans', sans-serif",
    }}>
      <Sidebar />
      <div style={{ flex: 1, display: "flex", flexDirection: "column", minWidth: 0 }}>
        <Header />
        <main style={{
          flex: 1, overflowY: "auto", padding: 24,
          background: isDark ? "#0f0f17" : "#f8fafc",
        }}>
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export default function DashboardLayout() {
  return (
    <ThemeProvider>
      <Layout />
    </ThemeProvider>
  );
}