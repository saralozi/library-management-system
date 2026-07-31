import {
  BookCheck,
  BookOpen,
  Book,
  Bookmark,
  Trash2,
  X
} from "lucide-react";

import type {
  AdminUserDetails
} from "../types/admin";

type AdminUserDetailsPageProps = {
  user: AdminUserDetails;
  isCurrentAdmin: boolean;
  isDeleting: boolean;
  onClose: () => void;

  onDelete: (
    user: AdminUserDetails
  ) => Promise<void>;
};

export function AdminUserDetailsPage({
  user,
  isCurrentAdmin,
  isDeleting,
  onClose,
  onDelete
}: AdminUserDetailsPageProps) {
  const userInitials = user.name
    .split(" ")
    .slice(0, 2)
    .map((namePart) =>
      namePart.charAt(0)
    )
    .join("")
    .toUpperCase();

  const completedBooks =
    user.books.filter(
      (book) =>
        book.status === "COMPLETED"
    ).length;

  const readingBooks =
    user.books.filter(
      (book) =>
        book.status === "READING"
    ).length;

  const wantToReadBooks =
    user.books.filter(
      (book) =>
        book.status === "WANT_TO_READ"
    ).length;

  const formatBookStatus = (
    status: string
  ) => {
    if (status === "COMPLETED") {
      return "Completed";
    }

    if (status === "READING") {
      return "Currently reading";
    }

    return "Want to read";
  };

  const getStatusClassName = (
    status: string
  ) => {
    if (status === "COMPLETED") {
      return "status-badge status-completed";
    }

    if (status === "READING") {
      return "status-badge status-reading";
    }

    return "status-badge status-want_to_read";
  };

  return (
    <div
      className="modal-backdrop"
      role="presentation"
      onClick={onClose}
    >
      <section
        className="admin-user-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="user-details-title"
        onClick={(event) => {
          event.stopPropagation();
        }}
      >
        <header className="admin-user-modal-header">
          <h2 id="user-details-title">
            User Details
          </h2>

          <button
            type="button"
            className="admin-modal-close-icon"
            onClick={onClose}
            aria-label="Close user details"
          >
            <X aria-hidden="true" />
          </button>
        </header>

        <div className="admin-user-modal-body">
          <section className="admin-user-modal-identity">
            <div className="admin-user-modal-avatar">
              {userInitials}
            </div>

            <div>
              <h3>{user.name}</h3>

              <p>{user.email}</p>

              <span>
                Member since{" "}
                {new Date(
                  user.createdAt
                ).toLocaleDateString(
                  undefined,
                  {
                    year: "numeric",
                    month: "long",
                    day: "numeric"
                  }
                )}
              </span>
            </div>
          </section>

          <section className="admin-user-book-stats">
            <article>
              <div
                className="admin-user-stat-icon"
                aria-hidden="true"
              >
                <Book/>
              </div>

              <div>
                <strong>
                  {user.books.length}
                </strong>

                <span>Total books</span>
              </div>
            </article>

            <article>
              <div
                className="admin-user-stat-icon completed"
                aria-hidden="true"
              >
                <BookCheck />
              </div>

              <div>
                <strong>
                  {completedBooks}
                </strong>

                <span>Completed</span>
              </div>
            </article>

            <article>
              <div
                className="admin-user-stat-icon reading"
                aria-hidden="true"
              >
                <BookOpen />
              </div>

              <div>
                <strong>
                  {readingBooks}
                </strong>

                <span>
                  Currently reading
                </span>
              </div>
            </article>

            <article>
              <div
                className="admin-user-stat-icon want"
                aria-hidden="true"
              >
                <Bookmark />
              </div>

              <div>
                <strong>
                  {wantToReadBooks}
                </strong>

                <span>Want to read</span>
              </div>
            </article>
          </section>

          <section className="admin-user-books-section">
            <div className="admin-user-books-heading">
              <div>
                <h3>Books in library</h3>

                <p>
                  All books belonging to this
                  user.
                </p>
              </div>

              <span>
                {user.books.length}{" "}
                {user.books.length === 1
                  ? "book"
                  : "books"}
              </span>
            </div>

            {user.books.length === 0 ? (
              <div className="admin-user-books-empty">
                <span aria-hidden="true">
                  <Book/>
                </span>

                <p>
                  This user has not added any
                  books yet.
                </p>
              </div>
            ) : (
              <div className="admin-user-books-list">
                {user.books.map((book) => (
                  <article
                    key={book.id}
                    className="admin-user-book-row"
                  >
                    <div className="admin-user-book-cover">
                      <span>
                        {book.title
                          .charAt(0)
                          .toUpperCase()}
                      </span>
                    </div>

                    <div className="admin-user-book-main">
                      <strong>
                        {book.title}
                      </strong>

                      <span>
                        {book.author}

                        {book.genre
                          ? ` · ${book.genre}`
                          : ""}
                      </span>
                    </div>

                    <span
                      className={getStatusClassName(
                        book.status
                      )}
                    >
                      {formatBookStatus(
                        book.status
                      )}
                    </span>
                  </article>
                ))}
              </div>
            )}
          </section>
        </div>

        <footer className="admin-user-modal-footer">
          <button
            type="button"
            className="admin-modal-cancel-button"
            onClick={onClose}
          >
            Close
          </button>

          <button
            type="button"
            className="admin-modal-delete-button"
            onClick={() => {
              void onDelete(user);
            }}
            disabled={
              isCurrentAdmin || isDeleting
            }
          >
            {!isCurrentAdmin && !isDeleting && (
              <Trash2 aria-hidden="true" />
            )}

            {isCurrentAdmin
              ? "Current account"
              : isDeleting
                ? "Deleting..."
                : "Delete user"}
          </button>
        </footer>
      </section>
    </div>
  );
}