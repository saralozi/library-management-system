import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-hot-toast";
import { useAuth } from "../context/AuthContext";
import { getApiErrorMessage } from "../utils/getApiErrorMessage";
import { AuthLayout } from "./AuthLayout";

export function RegisterPage() {
  const navigate = useNavigate();
  const { register } = useAuth();

  const [name, setName] = useState("");
  const [email, setEmail] =
    useState("");

  const [password, setPassword] =
    useState("");

  const [
    confirmPassword,
    setConfirmPassword
  ] = useState("");

  const [isSubmitting, setIsSubmitting] =
    useState(false);

  const handleRegister = async () => {
    const trimmedName = name.trim();

    const trimmedEmail =
      email.trim().toLowerCase();

    if (!trimmedName) {
      toast.error("Please enter your name.");
      return;
    }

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
        "Please enter a password."
      );
      return;
    }

    if (password.length < 8) {
      toast.error(
        "Password must contain at least 8 characters."
      );
      return;
    }

    if (!confirmPassword) {
      toast.error(
        "Please confirm your password."
      );
      return;
    }

    if (password !== confirmPassword) {
      toast.error(
        "Passwords do not match."
      );
      return;
    }

    if (isSubmitting) {
      return;
    }

    try {
      setIsSubmitting(true);

      await register({
        name: trimmedName,
        email: trimmedEmail,
        password,
        confirmPassword
      });

      toast.success(
        "Account created successfully."
      );

      navigate("/library");
    } catch (error) {
      toast.error(
        getApiErrorMessage(
          error,
          "Registration failed. Please try again."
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
          Get started
        </p>

        <h1>Create your Folio account</h1>

      </div>

      <form
        className="auth-form"
        onSubmit={(event) => {
          event.preventDefault();
          void handleRegister();
        }}
      >
        <div className="auth-field">
          <label htmlFor="name">
            Full name
          </label>

          <div className="auth-input-wrapper">

            <input
              id="name"
              type="text"
              value={name}
              onChange={(event) =>
                setName(event.target.value)
              }
              placeholder="Enter your full name"
              autoComplete="name"
              required
            />
          </div>
        </div>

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

        <div className="auth-form-row">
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
                  setPassword(
                    event.target.value
                  )
                }
                placeholder="At least 8 characters"
                autoComplete="new-password"
                required
              />
            </div>
          </div>

          <div className="auth-field">
            <label htmlFor="confirmPassword">
              Confirm password
            </label>

            <div className="auth-input-wrapper">


              <input
                id="confirmPassword"
                type="password"
                value={confirmPassword}
                onChange={(event) =>
                  setConfirmPassword(
                    event.target.value
                  )
                }
                placeholder="Repeat password"
                autoComplete="new-password"
                required
              />
            </div>
          </div>
        </div>

        <button
          className="auth-submit-button"
          type="submit"
          disabled={isSubmitting}
        >
          {isSubmitting
            ? "Creating account..."
            : "Create account"}
        </button>
      </form>

      <p className="auth-switch-text">
        Already have an account?{" "}
        <Link to="/login">
          Sign in
        </Link>
      </p>
    </AuthLayout>
  );
}