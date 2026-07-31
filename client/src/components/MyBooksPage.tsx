import {
  useEffect,
  useMemo,
  useState
} from "react";

import {
  Link,
  useNavigate,
  useSearchParams
} from "react-router-dom";

import { toast } from "react-hot-toast";

import {
  apiClient
} from "../api/apiClient";

import type {
  Book,
  BooksResponse,
  ReadingStatus
} from "../types/book";

import {
  getApiErrorMessage
} from "../utils/getApiErrorMessage";

import {
  BookDetails
} from "./BookDetail";

import "../css/my-books.css";

type StatusFilter =
  | ReadingStatus
  | "ALL";

type SortOption =
  | "NEWEST"
  | "OLDEST"
  | "TITLE_ASC"
  | "TITLE_DESC"
  | "AUTHOR_ASC"
  | "RATING_DESC";

type ViewMode =
  | "GRID"
  | "LIST";

function formatStatus(
  status: ReadingStatus
) {
  switch (status) {
    case "READING":
      return "Currently reading";

    case "COMPLETED":
      return "Completed";

    case "WANT_TO_READ":
      return "Want to read";
  }
}

function getStatusClassName(
  status: ReadingStatus
) {
  switch (status) {
    case "READING":
      return [
        "my-books-status",
        "my-books-status-reading"
      ].join(" ");

    case "COMPLETED":
      return [
        "my-books-status",
        "my-books-status-completed"
      ].join(" ");

    case "WANT_TO_READ":
      return [
        "my-books-status",
        "my-books-status-want"
      ].join(" ");
  }
}

export function MyBooksPage() {
  const navigate =
    useNavigate();

  const [
    searchParams,
    setSearchParams
  ] = useSearchParams();

  const genreFromUrl =
    searchParams.get("genre") ?? "ALL";

  const [
    books,
    setBooks
  ] = useState<Book[]>([]);

  const [
    selectedBook,
    setSelectedBook
  ] = useState<Book | null>(null);

  const [
    deletingBookId,
    setDeletingBookId
  ] = useState<number | null>(null);

  const [
    searchTerm,
    setSearchTerm
  ] = useState("");

  const [
    statusFilter,
    setStatusFilter
  ] = useState<StatusFilter>("ALL");

  const [
    genreFilter,
    setGenreFilter
  ] = useState(genreFromUrl);

  const [
    sortOption,
    setSortOption
  ] = useState<SortOption>("NEWEST");

  const [
    viewMode,
    setViewMode
  ] = useState<ViewMode>("GRID");

  const [
    isLoading,
    setIsLoading
  ] = useState(true);

  const [
    errorMessage,
    setErrorMessage
  ] = useState("");

  useEffect(() => {
    const loadBooks =
      async () => {
        try {
          setIsLoading(true);
          setErrorMessage("");

          const response =
            await apiClient.get<BooksResponse>(
              "/books"
            );

          setBooks(
            response.data.data.books
          );
        } catch (error) {
          setErrorMessage(
            getApiErrorMessage(
              error,
              "Could not load your books."
            )
          );
        } finally {
          setIsLoading(false);
        }
      };

    void loadBooks();
  }, []);

  useEffect(() => {
    setGenreFilter(
      genreFromUrl
    );
  }, [genreFromUrl]);

  const genres =
    useMemo(() => {
      const uniqueGenres =
        new Set<string>();

      books.forEach((book) => {
        const genre =
          book.genre?.trim();

        if (genre) {
          uniqueGenres.add(
            genre
          );
        }
      });

      return Array.from(
        uniqueGenres
      ).sort(
        (
          firstGenre,
          secondGenre
        ) =>
          firstGenre.localeCompare(
            secondGenre
          )
      );
    }, [books]);

  const currentlyReadingCount =
    books.filter(
      (book) =>
        book.status === "READING"
    ).length;

  const filteredAndSortedBooks =
    useMemo(() => {
      const normalizedSearch =
        searchTerm
          .trim()
          .toLowerCase();

      const filteredBooks =
        books.filter((book) => {
          const matchesSearch =
            !normalizedSearch ||
            book.title
              .toLowerCase()
              .includes(
                normalizedSearch
              ) ||
            book.author
              .toLowerCase()
              .includes(
                normalizedSearch
              );

          const matchesStatus =
            statusFilter === "ALL" ||
            book.status ===
              statusFilter;

          const matchesGenre =
            genreFilter === "ALL" ||
            book.genre
              ?.toLowerCase() ===
              genreFilter.toLowerCase();

          return (
            matchesSearch &&
            matchesStatus &&
            matchesGenre
          );
        });

      return [
        ...filteredBooks
      ].sort(
        (
          firstBook,
          secondBook
        ) => {
          switch (sortOption) {
            case "OLDEST":
              return (
                new Date(
                  firstBook.createdAt
                ).getTime() -
                new Date(
                  secondBook.createdAt
                ).getTime()
              );

            case "TITLE_ASC":
              return (
                firstBook.title.localeCompare(
                  secondBook.title
                )
              );

            case "TITLE_DESC":
              return (
                secondBook.title.localeCompare(
                  firstBook.title
                )
              );

            case "AUTHOR_ASC":
              return (
                firstBook.author.localeCompare(
                  secondBook.author
                )
              );

            case "RATING_DESC":
              return (
                (
                  secondBook.rating ??
                  -1
                ) -
                (
                  firstBook.rating ??
                  -1
                )
              );

            case "NEWEST":
            default:
              return (
                new Date(
                  secondBook.createdAt
                ).getTime() -
                new Date(
                  firstBook.createdAt
                ).getTime()
              );
          }
        }
      );
    }, [
      books,
      genreFilter,
      searchTerm,
      sortOption,
      statusFilter
    ]);

  const hasActiveFilters =
    searchTerm.trim() !== "" ||
    statusFilter !== "ALL" ||
    genreFilter !== "ALL";

  const handleGenreChange = (
    nextGenre: string
  ) => {
    setGenreFilter(
      nextGenre
    );

    if (nextGenre === "ALL") {
      setSearchParams({});
      return;
    }

    setSearchParams({
      genre: nextGenre
    });
  };

  const clearFilters = () => {
    setSearchTerm("");
    setStatusFilter("ALL");
    setGenreFilter("ALL");
    setSearchParams({});
  };

  const handleOpenBookDetails = (
    book: Book
  ) => {
    setSelectedBook(book);
  };

  const handleCloseBookDetails =
    () => {
      if (deletingBookId !== null) {
        return;
      }

      setSelectedBook(null);
    };

  const handleEditBook = (
    book: Book
  ) => {
    setSelectedBook(null);

    navigate(
      `/books/${book.id}/edit`
    );
  };

  const handleDeleteBook = async (
    book: Book
  ) => {
    const confirmed =
      window.confirm(
        `Are you sure you want to delete "${book.title}"?`
      );

    if (!confirmed) {
      return;
    }

    try {
      setDeletingBookId(
        book.id
      );

      await apiClient.delete(
        `/books/${book.id}`
      );

      setBooks(
        (currentBooks) =>
          currentBooks.filter(
            (currentBook) =>
              currentBook.id !==
              book.id
          )
      );

      setSelectedBook(null);

      toast.success(
        "Book deleted successfully."
      );
    } catch (error) {
      toast.error(
        getApiErrorMessage(
          error,
          "Could not delete the book."
        )
      );
    } finally {
      setDeletingBookId(null);
    }
  };

  if (isLoading) {
    return (
      <section className="library-state">
        <div className="library-loader" />

        <h1>
          Loading your books
        </h1>

        <p>
          Preparing your personal
          collection.
        </p>
      </section>
    );
  }

  if (errorMessage) {
    return (
      <section className="library-state">
        <h1>
          Could not load your books
        </h1>

        <p>
          {errorMessage}
        </p>
      </section>
    );
  }

  return (
    <section className="my-books-page">
      <header className="my-books-header">
        <div>
          <h1>
            My Books
          </h1>
        </div>

        <Link
          to="/books/new"
          className="my-books-add-button"
        >
          <span aria-hidden="true">
            ＋
          </span>
          Add Book
        </Link>
      </header>

      <section className="my-books-controls">
        <div className="my-books-filter-row">
          <label className="my-books-search">
            <span aria-hidden="true">
              ⌕
            </span>

            <input
              type="search"
              value={searchTerm}
              placeholder="Search by title or author..."
              onChange={(event) => {
                setSearchTerm(
                  event.target.value
                );
              }}
            />
          </label>

          <label className="my-books-select-field">
            <span>
              Status
            </span>

            <select
              value={statusFilter}
              onChange={(event) => {
                setStatusFilter(
                  event.target
                    .value as StatusFilter
                );
              }}
            >
              <option value="ALL">
                All statuses
              </option>

              <option value="READING">
                Currently reading
              </option>

              <option value="COMPLETED">
                Completed
              </option>

              <option value="WANT_TO_READ">
                Want to read
              </option>
            </select>
          </label>

          <label className="my-books-select-field">
            <span>
              Genre
            </span>

            <select
              value={genreFilter}
              onChange={(event) => {
                handleGenreChange(
                  event.target.value
                );
              }}
            >
              <option value="ALL">
                All genres
              </option>

              {genres.map(
                (genre) => (
                  <option
                    key={genre}
                    value={genre}
                  >
                    {genre}
                  </option>
                )
              )}
            </select>
          </label>

          <label className="my-books-select-field">
            <span>
              Sort by
            </span>

            <select
              value={sortOption}
              onChange={(event) => {
                setSortOption(
                  event.target
                    .value as SortOption
                );
              }}
            >
              <option value="NEWEST">
                Recently added
              </option>

              <option value="OLDEST">
                Oldest added
              </option>

              <option value="TITLE_ASC">
                Title A–Z
              </option>

              <option value="TITLE_DESC">
                Title Z–A
              </option>

              <option value="AUTHOR_ASC">
                Author A–Z
              </option>

              <option value="RATING_DESC">
                Highest rated
              </option>
            </select>
          </label>
        </div>

        <div className="my-books-control-footer">
          <div className="my-books-summary">
            <span>
              {" "}

              <strong>
                {books.length}
              </strong>

              {" "}

              {books.length === 1
                ? "book"
                : "books"}
            </span>

            <span className="my-books-summary-divider" />

            <span>
              {" "}

              <strong>
                {currentlyReadingCount}
              </strong>

              {" "}reading
            </span>

            {hasActiveFilters && (
              <>
                <span className="my-books-summary-divider" />

                <button
                  type="button"
                  className="my-books-clear-button"
                  onClick={clearFilters}
                >
                  Clear filters
                </button>
              </>
            )}
          </div>

          <div className="my-books-view-switch">
            <button
              type="button"
              className={
                viewMode === "GRID"
                  ? "active"
                  : ""
              }
              aria-label="Grid view"
              aria-pressed={
                viewMode === "GRID"
              }
              onClick={() => {
                setViewMode("GRID");
              }}
            >
              ▦
            </button>

            <button
              type="button"
              className={
                viewMode === "LIST"
                  ? "active"
                  : ""
              }
              aria-label="List view"
              aria-pressed={
                viewMode === "LIST"
              }
              onClick={() => {
                setViewMode("LIST");
              }}
            >
              ☷
            </button>
          </div>
        </div>
      </section>

      {filteredAndSortedBooks.length ===
      0 ? (
        <section className="my-books-empty">
          <div aria-hidden="true">
            ▤
          </div>

          <h2>
            {books.length === 0
              ? "Your library is empty"
              : "No books found"}
          </h2>

          <p>
            {books.length === 0
              ? "Add your first book to start building your personal collection."
              : "Try changing your search or filters."}
          </p>

          {books.length === 0 ? (
            <Link to="/books/new">
              Add your first book
            </Link>
          ) : (
            <button
              type="button"
              onClick={clearFilters}
            >
              Clear filters
            </button>
          )}
        </section>
      ) : (
        <div
          className={
            viewMode === "GRID"
              ? "my-books-grid"
              : "my-books-list"
          }
        >
          {filteredAndSortedBooks.map(
            (book) => (
              <article
                key={book.id}
                className="my-book-card"
              >
                <button
                  type="button"
                  className="my-book-card-main-link"
                  aria-label={`View details for ${book.title}`}
                  onClick={() => {
                    handleOpenBookDetails(
                      book
                    );
                  }}
                >
                  <div className="my-book-cover">
                    <span>
                      {book.title
                        .charAt(0)
                        .toUpperCase()}
                    </span>
                  </div>

                  <div className="my-book-content">
                    <div className="my-book-heading">
                      <div>
                        <h2>
                          {book.title}
                        </h2>

                        <p>
                          {book.author}
                        </p>
                      </div>
                    </div>

                    <span
                      className={
                        getStatusClassName(
                          book.status
                        )
                      }
                    >
                      {formatStatus(
                        book.status
                      )}
                    </span>

                    <div className="my-book-metadata">
                      <span>
                        ◇{" "}

                        {book.genre ||
                          "No genre"}
                      </span>

                      <span>
                        ☆{" "}

                        {book.rating !==
                          null &&
                        book.rating !==
                          undefined
                          ? book.rating
                          : "Not rated"}
                      </span>
                    </div>
                  </div>
                </button>

                <div className="my-book-actions">
                  <button
                    type="button"
                    onClick={() => {
                      handleOpenBookDetails(
                        book
                      );
                    }}
                  >
                    View details
                  </button>
                </div>
              </article>
            )
          )}
        </div>
      )}

      {selectedBook && (
        <BookDetails
          book={selectedBook}
          isDeleting={
            deletingBookId ===
            selectedBook.id
          }
          canEdit
          canDelete
          onClose={
            handleCloseBookDetails
          }
          onEdit={
            handleEditBook
          }
          onDelete={
            handleDeleteBook
          }
        />
      )}
    </section>
  );
}