import {
  BookOpen,
  ChevronRight,
  LayoutDashboard,
  BotMessageSquare,
  Users
} from "lucide-react";

import {
  NavLink,
  Outlet
} from "react-router-dom";

import { AIChatWidget } from "../components/AIChatWidget";
import { useAuth } from "../context/AuthContext";

import "../css/library.css";
import "../css/admin.css";

export function AdminLayout() {
  const { user } = useAuth();

  const userInitial =
    user?.name
      .charAt(0)
      .toUpperCase() ?? "A";

  return (
    <div className="library-layout">
      <aside className="library-sidebar">
        <div className="sidebar-brand">
          <div
            className="sidebar-brand-icon"
            aria-hidden="true"
          >
            <svg
              viewBox="0 0 48 48"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M24 12C19.5 8.5 14.5 7 8 7V34C14.5 34 19.5 35.5 24 39V12Z"
                stroke="currentColor"
                strokeWidth="2.4"
                strokeLinejoin="round"
              />

              <path
                d="M24 12C28.5 8.5 33.5 7 40 7V34C33.5 34 28.5 35.5 24 39V12Z"
                stroke="currentColor"
                strokeWidth="2.4"
                strokeLinejoin="round"
              />
            </svg>
          </div>

          <div>
            <h1 className="sidebar-brand-name">
              Folio
            </h1>

            <p className="admin-brand-label">
              Admin panel
            </p>
          </div>
        </div>

        <nav className="sidebar-navigation">
          <NavLink
            to="/admin"
            end
            className={({ isActive }) =>
              isActive
                ? "sidebar-link active"
                : "sidebar-link"
            }
          >
            <span
              className="sidebar-link-icon"
              aria-hidden="true"
            >
              <LayoutDashboard />
            </span>

            <span>Dashboard</span>
          </NavLink>

          <NavLink
            to="/admin/users"
            className={({ isActive }) =>
              isActive
                ? "sidebar-link active"
                : "sidebar-link"
            }
          >
            <span
              className="sidebar-link-icon"
              aria-hidden="true"
            >
              <Users />
            </span>

            <span>Users</span>
          </NavLink>

          <NavLink
            to="/admin/books"
            className={({ isActive }) =>
              isActive
                ? "sidebar-link active"
                : "sidebar-link"
            }
          >
            <span
              className="sidebar-link-icon"
              aria-hidden="true"
            >
              <BookOpen />
            </span>

            <span>Books</span>
          </NavLink>

          <NavLink
            to="/admin/ai"
            className={({ isActive }) =>
              isActive
                ? "sidebar-link active"
                : "sidebar-link"
            }
          >
            <span
              className="sidebar-link-icon"
              aria-hidden="true"
            >
              <BotMessageSquare />
            </span>

            <span>AI Assistant</span>
          </NavLink>
        </nav>

        <NavLink
          to="/admin/profile"
          className="sidebar-profile admin-profile-link"
          aria-label="Open administrator profile"
        >
          <div className="sidebar-avatar">
            {userInitial}
          </div>

          <div className="sidebar-profile-text">
            <strong>
              {user?.name ?? "Administrator"}
            </strong>

            <span>Administrator</span>
          </div>

          <span
            className="sidebar-profile-link"
            aria-hidden="true"
          >
            <ChevronRight />
          </span>
        </NavLink>
      </aside>

      <main className="library-main">
        <Outlet />
      </main>

      <AIChatWidget />
    </div>
  );
}