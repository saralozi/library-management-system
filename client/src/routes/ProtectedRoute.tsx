import {Navigate,Outlet} from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export function ProtectedRoute() {
  const {
    user,
    isAuthenticated,
    isLoading
  } = useAuth();
  if (isLoading) {
    return <p>Loading...</p>;
  }

  if (!isAuthenticated || !user) {
    return (
      <Navigate
        to="/login"
        replace
      />
    );
  }

  if (user.role === "ADMIN") {
    return (
      <Navigate
        to="/admin"
        replace
      />
    );
  }

  return <Outlet />;
}