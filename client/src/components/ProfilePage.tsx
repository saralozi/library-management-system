import {
  useEffect,
  useState,
  type FormEvent
} from "react";

import { useNavigate } from "react-router-dom";
import { apiClient } from "../api/apiClient";
import { useAuth } from "../context/AuthContext";
import type { User } from "../types/auth";
import { getApiErrorMessage } from "../utils/getApiErrorMessage";
import "../css/profile.css";

import {
  CalendarDays,
  KeyRound,
  LogOut,
  ShieldCheck,
  Target
} from "lucide-react";

type UpdateReadingGoalResponse = {
  success: true;

  data: {
    user: User;
  };
};

type ChangePasswordResponse = {
  success: true;

  data: {
    message: string;
  };
};

export function ProfilePage() {
  const navigate = useNavigate();

  const {
    user,
    logout,
    updateUser
  } = useAuth();

  const [readingGoal, setReadingGoal] =
    useState("");

  const [
    isSavingReadingGoal,
    setIsSavingReadingGoal
  ] = useState(false);

  const [
    readingGoalError,
    setReadingGoalError
  ] = useState("");

  const [
    readingGoalSuccess,
    setReadingGoalSuccess
  ] = useState("");

  const [
    isPasswordModalOpen,
    setIsPasswordModalOpen
  ] = useState(false);

  const [
    currentPassword,
    setCurrentPassword
  ] = useState("");

  const [
    newPassword,
    setNewPassword
  ] = useState("");

  const [
    confirmNewPassword,
    setConfirmNewPassword
  ] = useState("");

  const [
    isChangingPassword,
    setIsChangingPassword
  ] = useState(false);

  const [
    passwordError,
    setPasswordError
  ] = useState("");

  const [
    passwordSuccess,
    setPasswordSuccess
  ] = useState("");

  useEffect(() => {
    if (user) {
      setReadingGoal(
        String(user.readingGoal)
      );
    }
  }, [user]);

  const handleLogout = () => {
    logout();

    navigate("/login", {
      replace: true
    });
  };

  const handleReadingGoalSubmit = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    if (!user) {
      return;
    }

    const parsedReadingGoal =
      Number(readingGoal);

    if (
      !Number.isInteger(parsedReadingGoal) ||
      parsedReadingGoal < 1 ||
      parsedReadingGoal > 500
    ) {
      setReadingGoalError(
        "Enter a whole number between 1 and 500."
      );

      setReadingGoalSuccess("");

      return;
    }

    try {
      setIsSavingReadingGoal(true);
      setReadingGoalError("");
      setReadingGoalSuccess("");

      const response =
        await apiClient.patch<UpdateReadingGoalResponse>(
          "/auth/me/reading-goal",
          {
            readingGoal:
              parsedReadingGoal
          }
        );

      updateUser(
        response.data.data.user
      );

      setReadingGoal(
        String(
          response.data.data.user
            .readingGoal
        )
      );

      setReadingGoalSuccess(
        "Your reading goal has been updated."
      );
    } catch (error) {
      setReadingGoalError(
        getApiErrorMessage(
          error,
          "Could not update your reading goal."
        )
      );
    } finally {
      setIsSavingReadingGoal(false);
    }
  };

  const resetPasswordForm = () => {
    setCurrentPassword("");
    setNewPassword("");
    setConfirmNewPassword("");
    setPasswordError("");
    setPasswordSuccess("");
  };

  const openPasswordModal = () => {
    resetPasswordForm();
    setIsPasswordModalOpen(true);
  };

  const closePasswordModal = () => {
    if (isChangingPassword) {
      return;
    }

    setIsPasswordModalOpen(false);
    resetPasswordForm();
  };

  const handlePasswordSubmit = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    setPasswordError("");
    setPasswordSuccess("");

    if (!currentPassword) {
      setPasswordError(
        "Enter your current password."
      );

      return;
    }

    if (newPassword.length < 8) {
      setPasswordError(
        "New password must contain at least 8 characters."
      );

      return;
    }

    if (!/[a-z]/.test(newPassword)) {
      setPasswordError(
        "New password must contain a lowercase letter."
      );

      return;
    }

    if (!/[A-Z]/.test(newPassword)) {
      setPasswordError(
        "New password must contain an uppercase letter."
      );

      return;
    }

    if (!/[0-9]/.test(newPassword)) {
      setPasswordError(
        "New password must contain a number."
      );

      return;
    }

    if (
      newPassword !==
      confirmNewPassword
    ) {
      setPasswordError(
        "New passwords do not match."
      );

      return;
    }

    if (
      currentPassword ===
      newPassword
    ) {
      setPasswordError(
        "New password must be different from your current password."
      );

      return;
    }

    try {
      setIsChangingPassword(true);

      const response =
        await apiClient.patch<ChangePasswordResponse>(
          "/auth/me/password",
          {
            currentPassword,
            newPassword,
            confirmNewPassword
          }
        );

      setPasswordSuccess(
        response.data.data.message
      );

      setCurrentPassword("");
      setNewPassword("");
      setConfirmNewPassword("");
    } catch (error) {
      setPasswordError(
        getApiErrorMessage(
          error,
          "Could not change your password."
        )
      );
    } finally {
      setIsChangingPassword(false);
    }
  };

  if (!user) {
    return (
      <section className="app-page">
        <div className="profile-state">
          <h1>Profile</h1>

          <p>
            User information is unavailable.
          </p>
        </div>
      </section>
    );
  }

  const userInitial = user.name
    .charAt(0)
    .toUpperCase();

  const formattedMemberDate =
    new Date(
      user.createdAt
    ).toLocaleDateString(
      undefined,
      {
        year: "numeric",
        month: "long",
        day: "numeric"
      }
    );

  const readingGoalHasChanged =
    Number(readingGoal) !==
    user.readingGoal;

  return (
    <>
      <section className="app-page">
        <header className="app-page-header">
          <div className="app-page-heading">
            <h1 className="app-page-title">
              My Profile
            </h1>

            <p className="app-page-description">
              Manage your account and reading
              preferences.
            </p>
          </div>
        </header>

        <div className="app-page-content profile-page">
          <article className="profile-overview-card">
            <div className="profile-identity">
              <div className="profile-large-avatar">
                {userInitial}
              </div>

              <div className="profile-identity-details">
                <h2>{user.name}</h2>

                <p>{user.email}</p>
              </div>
            </div>

            <div className="profile-account-details">
              <div className="profile-detail-row">
                <div className="profile-detail-label">
                  <span
                    className="profile-detail-icon"
                    aria-hidden="true"
                  >
                     <ShieldCheck />
                  </span>

                  <span>Role</span>
                </div>

                <strong>
                  {user.role === "ADMIN"
                    ? "Administrator"
                    : "Regular user"}
                </strong>
              </div>

              <div className="profile-detail-row">
                <div className="profile-detail-label">
                  <span
                    className="profile-detail-icon"
                    aria-hidden="true"
                  >
                    <CalendarDays />
                  </span>

                  <span>Member since</span>
                </div>

                <strong>
                  {formattedMemberDate}
                </strong>
              </div>

              {user.role === "USER" && (
                <div className="profile-detail-row">
                  <div className="profile-detail-label">
                    <span
                      className="profile-detail-icon"
                      aria-hidden="true"
                    >
                      <Target />
                    </span>

                    <span>Reading goal</span>
                  </div>

                  <strong>
                    {user.readingGoal} books
                  </strong>
                </div>
              )}
            </div>
          </article>

          <div className="profile-actions-grid">
            {user.role === "USER" && (
              <article className="profile-action-card profile-reading-goal-card">
                <div className="profile-action-intro">
                  <div
                    className="profile-action-icon reading-goal"
                    aria-hidden="true"
                  >
                    <Target />
                  </div>

                  <div>
                    <h2>Reading goal</h2>

                    <p>
                      Choose how many books you
                      would like to complete.
                    </p>
                  </div>
                </div>

                <form
                  className="profile-reading-goal-form"
                  onSubmit={
                    handleReadingGoalSubmit
                  }
                >
                  <label htmlFor="readingGoal">
                    Number of books
                  </label>

                  <div className="profile-reading-goal-controls">
                    <input
                      id="readingGoal"
                      type="number"
                      min="1"
                      max="500"
                      step="1"
                      value={readingGoal}
                      onChange={(event) => {
                        setReadingGoal(
                          event.target.value
                        );

                        setReadingGoalError("");
                        setReadingGoalSuccess("");
                      }}
                    />

                    <button
                      type="submit"
                      className="profile-reading-goal-button"
                      disabled={
                        isSavingReadingGoal ||
                        !readingGoalHasChanged
                      }
                    >
                      {isSavingReadingGoal
                        ? "Saving..."
                        : "Save goal"}
                    </button>
                  </div>

                  <span className="profile-reading-goal-help">
                    Choose between 1 and 500
                    books.
                  </span>

                  {readingGoalError && (
                    <p className="profile-form-message profile-form-error">
                      {readingGoalError}
                    </p>
                  )}

                  {readingGoalSuccess && (
                    <p className="profile-form-message profile-form-success">
                      {readingGoalSuccess}
                    </p>
                  )}
                </form>
              </article>
            )}

            <article className="profile-action-card">
              <div className="profile-action-intro">
                <div
                  className="profile-action-icon security"
                  aria-hidden="true"
                >
                  <KeyRound />
                </div>

                <div>
                  <h2>
                    Change password
                  </h2>

                  <p>
                    Update the password used to
                    access your Folio account.
                  </p>
                </div>
              </div>

              <div className="profile-action-footer">
                <button
                  type="button"
                  className="profile-password-button"
                  onClick={openPasswordModal}
                >
                  Change password

                  <span aria-hidden="true">
                    →
                  </span>
                </button>
              </div>
            </article>

            <article className="profile-action-card profile-logout-card">
              <div className="profile-action-intro">
                <div
                  className="profile-action-icon logout"
                  aria-hidden="true"
                >
                  <LogOut />
                </div>

                <div>
                  <h2>Log out</h2>

                  <p>
                    End your current session and
                    return to the login page.
                  </p>
                </div>
              </div>

              <div className="profile-action-footer">
                <button
                  type="button"
                  className="profile-logout-button"
                  onClick={handleLogout}
                >
                  Log out
                </button>
              </div>
            </article>
          </div>
        </div>
      </section>

      {isPasswordModalOpen && (
        <div
          className="profile-modal-backdrop"
          role="presentation"
          onMouseDown={(event) => {
            if (
              event.target ===
              event.currentTarget
            ) {
              closePasswordModal();
            }
          }}
        >
          <section
            className="profile-password-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="changePasswordTitle"
          >
            <div className="profile-modal-header">
              <div>
                <p className="profile-modal-eyebrow">
                  Account security
                </p>

                <h2 id="changePasswordTitle">
                  Change password
                </h2>
              </div>

              <button
                type="button"
                className="profile-modal-close"
                onClick={closePasswordModal}
                disabled={isChangingPassword}
                aria-label="Close password modal"
              >
                ×
              </button>
            </div>

            <form
              className="profile-password-form"
              onSubmit={handlePasswordSubmit}
            >
              <label htmlFor="currentPassword">
                Current password
              </label>

              <input
                id="currentPassword"
                type="password"
                autoComplete="current-password"
                value={currentPassword}
                onChange={(event) => {
                  setCurrentPassword(
                    event.target.value
                  );

                  setPasswordError("");
                  setPasswordSuccess("");
                }}
              />

              <label htmlFor="newPassword">
                New password
              </label>

              <input
                id="newPassword"
                type="password"
                autoComplete="new-password"
                value={newPassword}
                onChange={(event) => {
                  setNewPassword(
                    event.target.value
                  );

                  setPasswordError("");
                  setPasswordSuccess("");
                }}
              />

              <label htmlFor="confirmNewPassword">
                Confirm new password
              </label>

              <input
                id="confirmNewPassword"
                type="password"
                autoComplete="new-password"
                value={confirmNewPassword}
                onChange={(event) => {
                  setConfirmNewPassword(
                    event.target.value
                  );

                  setPasswordError("");
                  setPasswordSuccess("");
                }}
              />

              <p className="profile-password-requirements">
                Use at least 8 characters,
                including an uppercase letter,
                lowercase letter and number.
              </p>

              {passwordError && (
                <p className="profile-form-message profile-form-error">
                  {passwordError}
                </p>
              )}

              {passwordSuccess && (
                <p className="profile-form-message profile-form-success">
                  {passwordSuccess}
                </p>
              )}

              <div className="profile-modal-actions">
                <button
                  type="button"
                  className="profile-modal-cancel"
                  onClick={closePasswordModal}
                  disabled={isChangingPassword}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="profile-modal-submit"
                  disabled={isChangingPassword}
                >
                  {isChangingPassword
                    ? "Changing..."
                    : "Change password"}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}
    </>
  );
}