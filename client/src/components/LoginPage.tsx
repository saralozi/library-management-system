import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-hot-toast";
import { useAuth } from "../context/AuthContext";
import { getApiErrorMessage } from "../utils/getApiErrorMessage";
import { AuthLayout } from "./AuthLayout";

export function LoginPage() {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] =
    useState("");

  const [isSubmitting, setIsSubmitting] =
    useState(false);

  const handleLogin = async () => {
    const trimmedEmail =
      email.trim().toLowerCase();

    if (!trimmedEmail) {
      toast.error(
        "Please enter your email address."
      );
      return;
    }

    const emailPattern =
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(trimmedEmail)) {
      toast.error(
        "Please enter a valid email address."
      );
      return;
    }

    if (!password) {
      toast.error(
        "Please enter your password."
      );
      return;
    }

    if (isSubmitting) {
      return;
    }

    try {
      setIsSubmitting(true);

      const loggedInUser = await login({
        email: trimmedEmail,
        password
      });

      toast.success("Login successful.");

      if (loggedInUser.role === "ADMIN") {
        navigate("/admin", {
          replace: true
        });
      } else {
        navigate("/library", {
          replace: true
        });
      }
    } catch (error) {
      toast.error(
        getApiErrorMessage(
          error,
          "Login failed. Please try again."
        )
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthLayout>
      <div className="auth-heading">
        <p className="auth-eyebrow">
          Welcome back
        </p>

        <h1>Sign in to Folio</h1>

      </div>

      <form
        className="auth-form"
        onSubmit={(event) => {
          event.preventDefault();
          void handleLogin();
        }}
      >
        <div className="auth-field">
          <label htmlFor="email">
            Email address
          </label>

          <div className="auth-input-wrapper">


            <input
              id="email"
              type="email"
              value={email}
              onChange={(event) =>
                setEmail(event.target.value)
              }
              placeholder="Enter your email"
              autoComplete="email"
              required
            />
          </div>
        </div>

        <div className="auth-field">
          <label htmlFor="password">
            Password
          </label>

          <div className="auth-input-wrapper">

            <input
              id="password"
              type="password"
              value={password}
              onChange={(event) =>
                setPassword(event.target.value)
              }
              placeholder="Enter your password"
              autoComplete="current-password"
              required
            />
          </div>
        </div>

        <button
          className="auth-submit-button"
          type="submit"
          disabled={isSubmitting}
        >
          {isSubmitting
            ? "Signing in..."
            : "Sign in"}
        </button>
      </form>

      <p className="auth-switch-text">
        Don&apos;t have an account?{" "}
        <Link to="/register">
          Create account
        </Link>
      </p>
    </AuthLayout>
  );
}