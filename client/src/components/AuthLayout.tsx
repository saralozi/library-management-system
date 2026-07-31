import type { ReactNode } from "react";

import "../css/auth.css";

type AuthLayoutProps = {
  children: ReactNode;
};

export function AuthLayout({
  children
}: AuthLayoutProps) {
  return (
    <main className="auth-page">
      <section className="auth-shell">
        <aside className="auth-image-panel">
          <div className="auth-image-overlay" />

          <div className="auth-image-content">
            <div className="auth-image-brand">
              <span className="auth-image-brand-icon">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  aria-hidden="true"
                >
                  <path
                    d="M3 5.5C3 4.67157 3.67157 4 4.5 4H9.5C11.1569 4 12.5 5.34315 12.5 7V20C12.5 18.8954 11.6046 18 10.5 18H4.5C3.67157 18 3 18.6716 3 19.5V5.5Z"
                    stroke="currentColor"
                    strokeWidth="1.7"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />

                  <path
                    d="M21 5.5C21 4.67157 20.3284 4 19.5 4H14.5C12.8431 4 11.5 5.34315 11.5 7V20C11.5 18.8954 12.3954 18 13.5 18H19.5C20.3284 18 21 18.6716 21 19.5V5.5Z"
                    stroke="currentColor"
                    strokeWidth="1.7"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </span>

              <span className="auth-image-brand-name">
                Folio
              </span>
            </div>

            <div className="auth-image-copy">
              <h2>
                Your library workspace.
              </h2>

              <span
                className="auth-image-divider"
                aria-hidden="true"
              />

              <p>
                Manage books, users, reading activity
                and insights from one place.
              </p>
            </div>

            <div
              className="auth-book-illustration"
              aria-hidden="true"
            >
              <svg
                viewBox="0 0 360 230"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M50 178V62C50 54.268 56.268 48 64 48H137C159.091 48 177 65.909 177 88V190C177 172.327 162.673 158 145 158H64C56.268 158 50 164.268 50 172V178Z"
                  stroke="currentColor"
                  strokeWidth="5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />

                <path
                  d="M304 178V62C304 54.268 297.732 48 290 48H217C194.909 48 177 65.909 177 88V190C177 172.327 191.327 158 209 158H290C297.732 158 304 164.268 304 172V178Z"
                  stroke="currentColor"
                  strokeWidth="5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />

                <path
                  d="M72 81H130"
                  stroke="currentColor"
                  strokeWidth="4"
                  strokeLinecap="round"
                />

                <path
                  d="M72 104H139"
                  stroke="currentColor"
                  strokeWidth="4"
                  strokeLinecap="round"
                />

                <path
                  d="M72 127H123"
                  stroke="currentColor"
                  strokeWidth="4"
                  strokeLinecap="round"
                />

                <path
                  d="M237 158V82H278V158"
                  stroke="currentColor"
                  strokeWidth="5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />

                <path
                  d="M218 158V98H237"
                  stroke="currentColor"
                  strokeWidth="5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />

                <path
                  d="M35 190H322"
                  stroke="currentColor"
                  strokeWidth="5"
                  strokeLinecap="round"
                />
              </svg>
            </div>
          </div>
        </aside>

        <section className="auth-form-panel">
          <div className="auth-form-container">
            {children}
          </div>
        </section>
      </section>
    </main>
  );
}