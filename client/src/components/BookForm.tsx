import {
  useEffect,
  useState
} from "react";

import {
  BadgeEuro,
  BookCheck,
  BookOpen,
  BookText,
  FileText,
  Save,
  Star,
  Tag,
  UserRound
} from "lucide-react";

import type {
  ReadingStatus
} from "../types/book";

import "../css/book-form.css";

export type BookFormMode =
  | "create"
  | "edit";

export type BookFormValues = {
  title: string;
  author: string;
  genre: string;
  status: ReadingStatus;
  price: string;
  pageCount: string;
  rating: string;
};

type BookFormProps = {
  mode: BookFormMode;

  initialValues: BookFormValues;

  isSubmitting: boolean;

  onSubmit: (
    values: BookFormValues
  ) => Promise<void>;

  onCancel: () => void;
};

function formatStatus(
  status: ReadingStatus
) {
  if (status === "READING") {
    return "Currently reading";
  }

  if (status === "COMPLETED") {
    return "Completed";
  }

  return "Want to read";
}

export function BookForm({
  mode,
  initialValues,
  isSubmitting,
  onSubmit,
  onCancel
}: BookFormProps) {
  const [
    title,
    setTitle
  ] = useState(
    initialValues.title
  );

  const [
    author,
    setAuthor
  ] = useState(
    initialValues.author
  );

  const [
    genre,
    setGenre
  ] = useState(
    initialValues.genre
  );

  const [
    status,
    setStatus
  ] = useState<ReadingStatus>(
    initialValues.status
  );

  const [
    price,
    setPrice
  ] = useState(
    initialValues.price
  );

  const [
    pageCount,
    setPageCount
  ] = useState(
    initialValues.pageCount
  );

  const [
    rating,
    setRating
  ] = useState(
    initialValues.rating
  );

  useEffect(() => {
    setTitle(
      initialValues.title
    );

    setAuthor(
      initialValues.author
    );

    setGenre(
      initialValues.genre
    );

    setStatus(
      initialValues.status
    );

    setPrice(
      initialValues.price
    );

    setPageCount(
      initialValues.pageCount
    );

    setRating(
      initialValues.rating
    );
  }, [initialValues]);

  const isEditMode =
    mode === "edit";

  const pageTitle =
    isEditMode
      ? "Edit Book"
      : "Add Book";

  const submitLabel =
    isEditMode
      ? "Save changes"
      : "Add book";

  const submittingLabel =
    isEditMode
      ? "Saving changes..."
      : "Adding book...";

  const previewTitle =
    title.trim() ||
    "Your book title will appear here";

  const previewAuthor =
    author.trim() ||
    "Author name";

  const previewGenre =
    genre.trim() ||
    "Not provided";

  const previewPrice =
    price === ""
      ? "Not provided"
      : `€${price}`;

  const previewPages =
    pageCount === ""
      ? "Not provided"
      : pageCount;

  const previewRating =
    rating === ""
      ? "Not rated"
      : `${rating}/5`;

  const handleSubmit = async () => {
    if (isSubmitting) {
      return;
    }

    await onSubmit({
      title,
      author,
      genre,
      status,
      price,
      pageCount,
      rating
    });
  };

  return (
    <section className="add-book-page">
      <header className="add-book-header">
        <div>
          <h1>
            {pageTitle}
          </h1>
        </div>
      </header>

      <div className="add-book-layout">
        <form
          className="add-book-form"
          onSubmit={(event) => {
            event.preventDefault();

            void handleSubmit();
          }}
        >
          <section className="add-book-form-section">
            <p className="add-book-section-label">
              Basic information
            </p>

            <div className="add-book-form-grid">
              <label className="add-book-field">
                <span>
                  Title
                  <strong>
                    *
                  </strong>
                </span>

                <div className="add-book-input-wrap">
                  <span
                    aria-hidden="true"
                    className="add-book-field-icon"
                  >
                    <BookText />
                  </span>

                  <input
                    id="title"
                    type="text"
                    value={title}
                    placeholder="e.g. The Hobbit"
                    disabled={isSubmitting}
                    onChange={(event) => {
                      setTitle(
                        event.target.value
                      );
                    }}
                    required
                  />
                </div>
              </label>

              <label className="add-book-field">
                <span>
                  Author
                  <strong>
                    *
                  </strong>
                </span>

                <div className="add-book-input-wrap">
                  <span
                    aria-hidden="true"
                    className="add-book-field-icon"
                  >
                    <UserRound />
                  </span>

                  <input
                    id="author"
                    type="text"
                    value={author}
                    placeholder="e.g. J. R. R. Tolkien"
                    disabled={isSubmitting}
                    onChange={(event) => {
                      setAuthor(
                        event.target.value
                      );
                    }}
                    required
                  />
                </div>
              </label>

              <label className="add-book-field">
                <span>
                  Genre
                </span>

                <div className="add-book-input-wrap">
                  <span
                    aria-hidden="true"
                    className="add-book-field-icon"
                  >
                    <Tag />
                  </span>

                  <input
                    id="genre"
                    type="text"
                    value={genre}
                    placeholder="e.g. Fantasy"
                    disabled={isSubmitting}
                    onChange={(event) => {
                      setGenre(
                        event.target.value
                      );
                    }}
                  />
                </div>

                <small>
                  Enter one main genre for
                  this book.
                </small>
              </label>

              <label className="add-book-field">
                <span>
                  Reading status
                  <strong>
                    *
                  </strong>
                </span>

                <div className="add-book-input-wrap">
                  <span
                    aria-hidden="true"
                    className="add-book-field-icon"
                  >
                    <BookOpen />
                  </span>

                  <select
                    id="status"
                    value={status}
                    disabled={isSubmitting}
                    onChange={(event) => {
                      setStatus(
                        event.target
                          .value as ReadingStatus
                      );
                    }}
                  >
                    <option value="WANT_TO_READ">
                      Want to read
                    </option>

                    <option value="READING">
                      Currently reading
                    </option>

                    <option value="COMPLETED">
                      Completed
                    </option>
                  </select>
                </div>
              </label>
            </div>
          </section>

          <div className="add-book-form-divider" />

          <section className="add-book-form-section">
            <p className="add-book-section-label">
              Additional details
            </p>

            <div className="add-book-form-grid add-book-extra-grid">
              <label className="add-book-field">
                <span>
                  Price

                  <small>
                    Optional
                  </small>
                </span>

                <div className="add-book-input-wrap">
                  <span
                    aria-hidden="true"
                    className="add-book-field-icon"
                  >
                    <BadgeEuro />
                  </span>

                  <input
                    id="price"
                    type="number"
                    min="0"
                    step="0.01"
                    value={price}
                    placeholder="e.g. 12.99"
                    disabled={isSubmitting}
                    onChange={(event) => {
                      setPrice(
                        event.target.value
                      );
                    }}
                  />
                </div>

                <small>
                  Enter a non-negative
                  number.
                </small>
              </label>

              <label className="add-book-field">
                <span>
                  Page count

                  <small>
                    Optional
                  </small>
                </span>

                <div className="add-book-input-wrap">
                  <span
                    aria-hidden="true"
                    className="add-book-field-icon"
                  >
                    <FileText />
                  </span>

                  <input
                    id="pageCount"
                    type="number"
                    min="1"
                    step="1"
                    value={pageCount}
                    placeholder="e.g. 320"
                    disabled={isSubmitting}
                    onChange={(event) => {
                      setPageCount(
                        event.target.value
                      );
                    }}
                  />
                </div>

                <small>
                  Enter a positive whole
                  number.
                </small>
              </label>

              <label className="add-book-field">
                <span>
                  Rating

                  <small>
                    Optional
                  </small>
                </span>

                <div className="add-book-input-wrap">
                  <span
                    aria-hidden="true"
                    className="add-book-field-icon"
                  >
                    <Star />
                  </span>

                  <input
                    id="rating"
                    type="number"
                    min="0"
                    max="5"
                    step="0.1"
                    value={rating}
                    placeholder="e.g. 4.5"
                    disabled={isSubmitting}
                    onChange={(event) => {
                      setRating(
                        event.target.value
                      );
                    }}
                  />
                </div>

                <small>
                  Enter a number from 0 to
                  5.
                </small>
              </label>
            </div>
          </section>

          <footer className="add-book-form-actions">
            <button
              type="button"
              className="add-book-cancel-button"
              disabled={isSubmitting}
              onClick={onCancel}
            >
              Cancel
            </button>

            <button
              type="submit"
              className="add-book-submit-button"
              disabled={isSubmitting}
            >
              <span aria-hidden="true">
                {isEditMode ? (
                  <Save />
                ) : (
                  <BookCheck />
                )}
              </span>

              {isSubmitting
                ? submittingLabel
                : submitLabel}
            </button>
          </footer>
        </form>

        <aside className="add-book-preview">
          <div className="add-book-preview-heading">
            <h2>
              Book Preview
            </h2>
          </div>

          <div className="add-book-preview-cover">
            <div className="preview-book">
              <span
                aria-hidden="true"
                className="preview-book-symbol"
              >
                {previewTitle
                  .charAt(0)
                  .toUpperCase()}
              </span>
            </div>

            <h3>
              {previewTitle}
            </h3>

            <p>
              by {previewAuthor}
            </p>
          </div>

          <div className="add-book-preview-list">
            <div>
              <span>
                Genre
              </span>

              <strong>
                {previewGenre}
              </strong>
            </div>

            <div>
              <span>
                Status
              </span>

              <strong className="add-book-preview-status">
                {formatStatus(
                  status
                )}
              </strong>
            </div>

            <div>
              <span>
                Price
              </span>

              <strong>
                {previewPrice}
              </strong>
            </div>

            <div>
              <span>
                Pages
              </span>
              <strong>
                {previewPages}
              </strong>
            </div>

            <div>
              <span>
                Rating
              </span>

              <strong>
                {previewRating}
              </strong>
            </div>
          </div>
        </aside>
      </div>
    </section>
  );
}