import {
  BookOpen,
  ChevronRight,
  House,
  Plus,
  BotMessageSquare
} from "lucide-react";

import {
  Link,
  NavLink
} from "react-router-dom";

import { useAuth } from "../context/AuthContext";

export function Navbar() {
  const { user } = useAuth();

  return (
    <aside className="library-sidebar">
      <div className="sidebar-brand">
        <div className="sidebar-brand-icon">
          <svg
            viewBox="0 0 48 48"
            aria-hidden="true"
          >
            <path
              d="M24 37c-4.5-5-10.5-7-18-6V10c7.5-1 13.5 1 18 6 4.5-5 10.5-7 18-6v21c-7.5-1-13.5 1-18 6Z"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinejoin="round"
            />

            <path
              d="M24 16v21"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
            />
          </svg>
        </div>

        <div>
          <p className="sidebar-brand-name">
            Folio
          </p>
        </div>
      </div>

      <nav className="sidebar-navigation">
        <NavLink
          to="/library"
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
            <House />
          </span>

          <span>Overview</span>
        </NavLink>

        <NavLink
          to="/library/books"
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

          <span>My Books</span>
        </NavLink>

        <NavLink
          to="/books/new"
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
            <Plus />
          </span>

          <span>Add Book</span>
        </NavLink>

        <NavLink
          to="/ai"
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

      <Link
        to="/profile"
        className="sidebar-profile"
        aria-label="Open profile"
      >
        <div className="sidebar-avatar">
          {user?.name
            ?.charAt(0)
            .toUpperCase() ?? "U"}
        </div>

        <div className="sidebar-profile-text">
          <strong>
            {user?.name ?? "Library User"}
          </strong>
        </div>

        <span
          className="sidebar-profile-link"
          aria-hidden="true"
        >
          <ChevronRight />
        </span>
      </Link>
    </aside>
  );
}