import { Outlet } from "react-router-dom";

import { AIChatWidget } from "../components/AIChatWidget";
import { Navbar } from "./Navbar";

import "../css/library.css";

export function MainLayout() {
  return (
    <div className="library-layout">
      <Navbar />

      <main className="library-main">
        <Outlet />
      </main>

      <AIChatWidget />
    </div>
  );
}