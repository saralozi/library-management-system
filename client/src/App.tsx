import {
  Navigate,
  Route,
  Routes
} from "react-router-dom";

import { MainLayout } from "./components/MainLayout";
import { AdminLayout } from "./components/AdminLayout";
import { AdminRoute } from "./routes/AdminRoute";
import { ProtectedRoute } from "./routes/ProtectedRoute";
import { AddBookPage } from "./components/AddBookPage";
import { AdminDashboardPage } from "./components/AdminDashboardPage";
import { AdminUsersPage } from "./components/AdminUsersPage";
import { AdminBooksPage } from "./components/AdminBooksPage";
import { AIAssistantPage } from "./components/AIAssistantPage";
import { LoginPage } from "./components/LoginPage";
import { MyLibraryPage } from "./components/MyLibraryPage";
import { MyBooksPage } from "./components/MyBooksPage";
import { NotFoundPage } from "./components/NotFoundPage";
import { ProfilePage } from "./components/ProfilePage";
import { RegisterPage } from "./components/RegisterPage";
import { EditBookPage } from "./components/EditBookPage";

export default function App() {
  return (
    <Routes>
      {/* Default route */}
      <Route
        path="/"
        element={
          <Navigate
            to="/login"
            replace
          />
        }
      />

      {/* Public routes */}
      <Route
        path="/login"
        element={<LoginPage />}
      />

      <Route
        path="/register"
        element={<RegisterPage />}
      />

      {/* Regular user routes */}
      <Route element={<ProtectedRoute />}>
        <Route element={<MainLayout />}>
          <Route
            path="/library"
            element={<MyLibraryPage />}
          />

          <Route
            path="/library/books"
            element={<MyBooksPage />}
          />

          <Route
            path="/books/new"
            element={<AddBookPage />}
          />

          <Route
            path="/books/:id/edit"
            element={<EditBookPage />}
          />

          <Route
            path="/ai"
            element={<AIAssistantPage />}
          />

          <Route
            path="/profile"
            element={<ProfilePage />}
          />
        </Route>
      </Route>

      {/* Admin routes */}
      <Route element={<AdminRoute />}>
        <Route
          path="/admin"
          element={<AdminLayout />}
        >
          <Route
            index
            element={<AdminDashboardPage />}
          />

          <Route
            path="users"
            element={<AdminUsersPage />}
          />

          <Route
            path="books"
            element={<AdminBooksPage />}
          />

          <Route
            path="ai"
            element={<AIAssistantPage />}
          />

          <Route
            path="profile"
            element={<ProfilePage />}
          />
        </Route>
      </Route>

      {/* Not found */}
      <Route
        path="*"
        element={<NotFoundPage />}
      />
    </Routes>
  );
}