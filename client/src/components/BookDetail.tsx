import type {
  Book
} from "../types/book";

type BookDetailsProps = {
  book: Book;
  isDeleting: boolean;

  canEdit?: boolean;
  canDelete?: boolean;

  onClose: () => void;

  onEdit?: (
    book: Book
  ) => void;

  onDelete?: (
    book: Book
  ) => Promise<void>;
};

export function BookDetails({
  book,
  isDeleting,
  canEdit = false,
  canDelete = false,
  onClose,
  onEdit,
  onDelete
}: BookDetailsProps) {
  const formattedStatus =
    book.status === "COMPLETED"
      ? "Completed"
      : book.status === "READING"
        ? "Currently reading"
        : "Want to read";

  const statusClassName =
    book.status === "COMPLETED"
      ? "status-badge status-completed"
      : book.status === "READING"
        ? "status-badge status-reading"
        : "status-badge status-want_to_read";

  const formattedPrice =
    book.price !== null &&
    book.price !== undefined
      ? `€${book.price}`
      : "Not provided";

  const formattedRating =
    book.rating !== null &&
    book.rating !== undefined
      ? `${book.rating}/5`
      : "Not rated";

  const formattedPublishedDate =
    book.publishedAt
      ? new Date(
          book.publishedAt
        ).toLocaleDateString(
          undefined,
          {
            year: "numeric",
            month: "long",
            day: "numeric"
          }
        )
      : "Not provided";

  const formattedAddedDate =
    new Date(
      book.createdAt
    ).toLocaleDateString(
      undefined,
      {
        year: "numeric",
        month: "long",
        day: "numeric"
      }
    );

  const handleEdit = () => {
    if (!onEdit) {
      return;
    }

    onEdit(book);
  };

  const handleDelete = () => {
    if (!onDelete) {
      return;
    }

    void onDelete(book);
  };

  return (
    <div
      className="modal-backdrop"
      role="presentation"
      onClick={() => {
        if (!isDeleting) {
          onClose();
        }
      }}
    >
      <section
        className="admin-book-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="book-details-title"
        onClick={(event) => {
          event.stopPropagation();
        }}
      >
        <header className="admin-user-modal-header">
          <h2 id="book-details-title">
            Book Details
          </h2>

          <button
            type="button"
            className="admin-modal-close-icon"
            onClick={onClose}
            aria-label="Close book details"
            disabled={isDeleting}
          >
            ×
          </button>
        </header>

        <div className="admin-book-modal-body">
          <section className="admin-book-modal-identity">
            <div className="admin-book-modal-cover">
              {book.title
                .charAt(0)
                .toUpperCase()}
            </div>

            <div className="admin-book-modal-details">
              <h3>
                {book.title}
              </h3>

              <p>
                by {book.author}
              </p>

              <span
                className={statusClassName}
              >
                {formattedStatus}
              </span>

              <div className="admin-book-information-grid">
                <div>
                  <span>
                    Genre
                  </span>

                  <strong>
                    {book.genre ||
                      "Not provided"}
                  </strong>
                </div>

                <div>
                  <span>
                    Rating
                  </span>

                  <strong>
                    {formattedRating}
                  </strong>
                </div>

                <div>
                  <span>
                    Page count
                  </span>

                  <strong>
                    {book.pageCount ??
                      "Not provided"}
                  </strong>
                </div>

                <div>
                  <span>
                    Price
                  </span>

                  <strong>
                    {formattedPrice}
                  </strong>
                </div>

                <div>
                  <span>
                    Published
                  </span>

                  <strong>
                    {formattedPublishedDate}
                  </strong>
                </div>

                <div>
                  <span>
                    Added to Folio
                  </span>

                  <strong>
                    {formattedAddedDate}
                  </strong>
                </div>
              </div>
            </div>
          </section>

        </div>

        <footer className="admin-user-modal-footer">
          <button
            type="button"
            className="admin-modal-cancel-button"
            onClick={onClose}
            disabled={isDeleting}
          >
            Close
          </button>

          {canEdit && onEdit && (
            <button
              type="button"
              className="admin-modal-edit-button"
              onClick={handleEdit}
              disabled={isDeleting}
            >
              Edit book
            </button>
          )}

          {canDelete && onDelete && (
            <button
              type="button"
              className="admin-modal-delete-button"
              onClick={handleDelete}
              disabled={isDeleting}
            >
              {isDeleting
                ? "Deleting..."
                : "Delete book"}
            </button>
          )}
        </footer>
      </section>
    </div>
  );
}