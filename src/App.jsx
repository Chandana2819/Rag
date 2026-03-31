import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";

import Login           from "./pages/Login";
import ContactForm     from "./pages/ContactForm";
import PartnerForm     from "./pages/PartnerForm";
import SponsorshipForm from "./pages/SponsorshipForm";
import Events          from "./pages/Events";


import RagDocuments from "./pages/rag/Documents";
import RagSearch    from "./pages/rag/Search";
import RagAsk       from "./pages/rag/Ask";
import RagChat      from "./pages/rag/Chat";
import RagCompare   from "./pages/rag/Compare";
import RagStats     from "./pages/rag/Stats";

import DashboardLayout from "./components/layout/DashboardLayout";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Login />} />
      <Route element={<DashboardLayout />}>
        <Route path="/contact-form"     element={<ContactForm />} />
        <Route path="/partner-form"     element={<PartnerForm />} />
        <Route path="/sponsorship-form" element={<SponsorshipForm />} />
        <Route path="/events"           element={<Events />} />
        <Route path="/rag/documents"    element={<RagDocuments />} />
        <Route path="/rag/search"       element={<RagSearch />} />
        <Route path="/rag/ask"          element={<RagAsk />} />
        <Route path="/rag/chat"         element={<RagChat />} />
        <Route path="/rag/compare"      element={<RagCompare />} />
        <Route path="/rag/stats"        element={<RagStats />} />
        <Route path="*" element={<Navigate to="/events" replace />} />
      </Route>
    </Routes>
  );
}