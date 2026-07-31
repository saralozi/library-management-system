import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { apiClient } from "../api/apiClient";
import type { Book, BooksResponse, ReadingStatus } from "../types/book";
import { getApiErrorMessage } from "../utils/getApiErrorMessage";
import { useAuth } from "../context/AuthContext";
import { BookDetails } from "./BookDetail";
import {
  BookOpen,
  Bookmark,
  CheckCircle2,
  Lightbulb,
  Plus,
  Search
} from "lucide-react";

type StatusFilter = ReadingStatus | "ALL";

type SortOption =
  | "NEWEST"
  | "OLDEST"
  | "RATING_DESC"
  | "RATING_ASC";

type RecommendationReason =
  | "HIGH_RATED_BOOK"
  | "FAVORITE_AUTHOR"
  | "COMPLETED_BOOK"
  | "PREFERRED_GENRE"
  | "POPULAR";

type BookRecommendation = {
  title: string;
  author: string;
  genre: string | null;
  popularity: number;
  reason: string;
  reasonType: RecommendationReason;
};

type RecommendationsResponse = {
  success: boolean;

  data: {
    recommendations: BookRecommendation[];
  };
};


function formatStatus(
  status: ReadingStatus
) {
  switch (status) {
    case "WANT_TO_READ":
      return "Want to read";

    case "READING":
      return "Currently reading";

    case "COMPLETED":
      return "Completed";
  }
}

function formatDate(date: string) {
  return new Date(date).toLocaleDateString(
    undefined,
    {
      month: "short",
      day: "numeric",
      year: "numeric"
    }
  );
}

export function MyLibraryPage() {
  const navigate = useNavigate();

  const { user } = useAuth();


  const readingGoal =
    user?.readingGoal ?? 12;

  const [books, setBooks] =
    useState<Book[]>([]);

  const [
    recommendations,
    setRecommendations
  ] = useState<BookRecommendation[]>([]);

  const [searchTerm, setSearchTerm] =
    useState("");

  const [statusFilter, setStatusFilter] =
    useState<StatusFilter>("ALL");

  const [genreFilter, setGenreFilter] =
    useState("ALL");

  const [minimumRating, setMinimumRating] =
    useState("ALL");

  const [sortOption, setSortOption] =
    useState<SortOption>("NEWEST");

  const [isLoading, setIsLoading] =
    useState(true);

  const [errorMessage, setErrorMessage] =
    useState("");

  const [
    selectedBook,
    setSelectedBook
  ] = useState<Book | null>(null);

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        setIsLoading(true);
        setErrorMessage("");

        const [
          booksResponse,
          recommendationsResponse
        ] = await Promise.all([
          apiClient.get<BooksResponse>(
            "/books"
          ),

          apiClient.get<RecommendationsResponse>(
            "/recommendations"
          )
        ]);

        setBooks(
          booksResponse.data.data.books
        );

        setRecommendations(
          recommendationsResponse
            .data
            .data
            .recommendations
        );
      } catch (error) {
        setErrorMessage(
          getApiErrorMessage(
            error,
            "Could not load your library."
          )
        );
      } finally {
        setIsLoading(false);
      }
    };

    void loadDashboard();
  }, []);

  const totalBooks = books.length;

  const currentlyReadingCount =
    books.filter(
      (book) =>
        book.status === "READING"
    ).length;

  const completedCount =
    books.filter(
      (book) =>
        book.status === "COMPLETED"
    ).length;

  const wantToReadCount =
    books.filter(
      (book) =>
        book.status === "WANT_TO_READ"
    ).length;

  const readingGoalPercentage = Math.min(
    Math.round(
      (
        completedCount /
        readingGoal
      ) * 100
    ),
    100
  );

  const booksRemainingForGoal = Math.max(
    readingGoal -
    completedCount,
    0
  );

  const recentBooks = useMemo(
    () =>
      [...books]
        .sort(
          (
            firstBook,
            secondBook
          ) =>
            new Date(
              secondBook.createdAt
            ).getTime() -
            new Date(
              firstBook.createdAt
            ).getTime()
        )
        .slice(0, 4),
    [books]
  );

  const topRatedBooks = useMemo(
    () =>
      [...books]
        .filter(
          (book) =>
            book.rating !== null &&
            book.rating !== undefined
        )
        .sort(
          (
            firstBook,
            secondBook
          ) =>
            (
              secondBook.rating ?? 0
            ) -
            (
              firstBook.rating ?? 0
            )
        )
        .slice(0, 3),
    [books]
  );

  const categoryCounts = useMemo(() => {
    const counts =
      new Map<string, number>();

    books.forEach((book) => {
      const genre =
        book.genre?.trim() ||
        "Uncategorized";

      counts.set(
        genre,
        (
          counts.get(genre) ?? 0
        ) + 1
      );
    });

    return Array.from(
      counts.entries()
    )
      .map(([name, count]) => ({
        name,
        count
      }))
      .sort(
        (
          firstCategory,
          secondCategory
        ) =>
          secondCategory.count -
          firstCategory.count
      );
  }, [books]);

  const authorCounts = useMemo(() => {
    const counts =
      new Map<string, number>();

    books.forEach((book) => {
      counts.set(
        book.author,
        (
          counts.get(
            book.author
          ) ?? 0
        ) + 1
      );
    });

    return Array.from(
      counts.entries()
    )
      .map(([name, count]) => ({
        name,
        count
      }))
      .sort(
        (
          firstAuthor,
          secondAuthor
        ) =>
          secondAuthor.count -
          firstAuthor.count
      )
      .slice(0, 5);
  }, [books]);

  const genres = categoryCounts
    .filter(
      (category) =>
        category.name !==
        "Uncategorized"
    )
    .map(
      (category) =>
        category.name
    )
    .sort(
      (
        firstGenre,
        secondGenre
      ) =>
        firstGenre.localeCompare(
          secondGenre
        )
    );

  const filteredBooks =
    books.filter((book) => {
      const searchValue =
        searchTerm
          .toLowerCase()
          .trim();

      const title =
        book.title.toLowerCase();

      const author =
        book.author.toLowerCase();

      const genre =
        book.genre?.toLowerCase() ??
        "";

      const description =
        book.description
          ?.toLowerCase() ?? "";

      const matchesSearch =
        !searchValue ||
        title.includes(
          searchValue
        ) ||
        author.includes(
          searchValue
        ) ||
        genre.includes(
          searchValue
        ) ||
        description.includes(
          searchValue
        );

      const matchesStatus =
        statusFilter === "ALL" ||
        book.status ===
        statusFilter;

      const matchesGenre =
        genreFilter === "ALL" ||
        book.genre ===
        genreFilter;

      const matchesRating =
        minimumRating === "ALL" ||
        (
          book.rating !== null &&
          book.rating >=
          Number(
            minimumRating
          )
        );

      return (
        matchesSearch &&
        matchesStatus &&
        matchesGenre &&
        matchesRating
      );
    });

  const sortedBooks =
    [...filteredBooks].sort(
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

          case "RATING_ASC":
            return (
              (
                firstBook.rating ??
                6
              ) -
              (
                secondBook.rating ??
                6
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

  const hasActiveFilters =
    searchTerm.trim() !== "" ||
    statusFilter !== "ALL" ||
    genreFilter !== "ALL" ||
    minimumRating !== "ALL";

  const clearSearchAndFilters =
    () => {
      setSearchTerm("");
      setStatusFilter("ALL");
      setGenreFilter("ALL");
      setMinimumRating("ALL");
    };

  if (isLoading) {
    return (
      <section className="library-state">
        <div className="library-loader" />

        <h1>
          Loading your library
        </h1>

        <p>
          Preparing your books,
          recommendations and reading
          overview.
        </p>
      </section>
    );
  }

  if (errorMessage) {
    return (
      <section className="library-state">
        <h1>
          Could not load your library
        </h1>

        <p>{errorMessage}</p>
      </section>
    );
  }

  return (
    <section
      id="overview"
      className="library-dashboard"
    >
      <header className="dashboard-header">
        <div>
          <h1>
            Welcome back,{" "}
            {user?.name?.split(" ")[0] ??
              "Reader"}
          </h1>

          <p>
            Here&apos;s what is
            happening in your library
            today.
          </p>
        </div>

        <div className="dashboard-header-actions">
          <label
            className="dashboard-search"
            htmlFor="dashboardSearch"
          >
            <span aria-hidden="true">
              <Search />
            </span>

            <input
              id="dashboardSearch"
              type="search"
              placeholder="Search books, authors, categories..."
              value={searchTerm}
              onChange={(event) => {
                setSearchTerm(
                  event.target.value
                );
              }}
            />
          </label>
        </div>
      </header>

      <div className="dashboard-stat-grid">
        <article className="dashboard-stat-card">
          <div className="stat-icon stat-icon-green">
            ▥
          </div>

          <div>
            <p>Total Books</p>

            <strong>
              {totalBooks}
            </strong>

            <span>
              Your complete collection
            </span>
          </div>
        </article>

        <article className="dashboard-stat-card">
          <div className="stat-icon stat-icon-gold">
            <BookOpen />
          </div>

          <div>
            <p>
              Currently Reading
            </p>

            <strong>
              {currentlyReadingCount}
            </strong>

            <span>
              Books in progress
            </span>
          </div>
        </article>

        <article className="dashboard-stat-card">
          <div className="stat-icon stat-icon-green">
            <CheckCircle2 />
          </div>

          <div>
            <p>Completed</p>

            <strong>
              {completedCount}
            </strong>

            <span>
              Finished books
            </span>
          </div>
        </article>

        <article className="dashboard-stat-card">
          <div className="stat-icon stat-icon-gold">
            <Bookmark />
          </div>

          <div>
            <p>Want to Read</p>

            <strong>
              {wantToReadCount}
            </strong>

            <span>
              Saved for later
            </span>
          </div>
        </article>
      </div>

      <div className="dashboard-primary-grid">
        <article className="dashboard-panel recent-books-panel">
          <div className="panel-heading">
            <div>
              <h2>Recent Books</h2>
            </div>

            <Link to="/books">
              View all
            </Link>
          </div>

          {recentBooks.length === 0 ? (
            <div className="panel-empty">
              <p>
                Your recent books will
                appear here.
              </p>
            </div>
          ) : (
            <div className="recent-book-list">
              {recentBooks.map(
                (book) => (
                  <button
                    key={book.id}
                    type="button"
                    className="recent-book-row"
                    aria-label={`View details for ${book.title}`}
                    onClick={() => {
                      setSelectedBook(book);
                    }}
                  >
                    <div className="book-cover-placeholder">
                      <span>
                        {book.title
                          .charAt(0)
                          .toUpperCase()}
                      </span>
                    </div>

                    <div className="recent-book-main">
                      <strong>
                        {book.title}
                      </strong>

                      <span>
                        {book.author}
                      </span>
                    </div>

                    <span
                      className={`status-badge status-${book.status.toLowerCase()}`}
                    >
                      {formatStatus(
                        book.status
                      )}
                    </span>

                    <time>
                      {formatDate(
                        book.createdAt
                      )}
                    </time>

                    <span
                      className="row-arrow"
                      aria-hidden="true"
                    >
                      ›
                    </span>
                  </button>
                )
              )}
            </div>
          )}
        </article>

        <article className="dashboard-panel reading-goal-panel">
          <div className="panel-heading">
            <div>
              <h2>
                Reading Goal
              </h2>
            </div>
          </div>

          <div className="reading-goal-content">
            <div
              className="goal-circle"
              style={{
                background: `conic-gradient(
                  #173f30
                  ${readingGoalPercentage}%,
                  #e7e7df
                  ${readingGoalPercentage}% 100%
                )`
              }}
            >
              <div>
                <strong>
                  {readingGoalPercentage}%
                </strong>

                <span>of goal</span>
              </div>
            </div>

            <div className="reading-goal-details">
              <h3>
                {completedCount} of{" "}
                {readingGoal} books
              </h3>

              <p>
                {booksRemainingForGoal ===
                  0
                  ? "You reached your yearly reading goal."
                  : `${booksRemainingForGoal} books left to reach your goal.`}
              </p>

              <div className="goal-progress-track">
                <div
                  style={{
                    width: `${readingGoalPercentage}%`
                  }}
                />
              </div>
            </div>
          </div>
        </article>
      </div>

      <section className="dashboard-recommendations">
        <div className="recommendation-heading">
          <div>

            <h2>Recommended for You</h2>
          </div>
        </div>

        {recommendations.length === 0 ? (
          <div className="recommendation-empty">
            <div
              className="recommendation-empty-icon"
              aria-hidden="true"
            >
              <Lightbulb />
            </div>

            <div>
              <h3>No recommendations yet</h3>

              <p>
                Add, complete, and rate more books to help us
                understand what you enjoy.
              </p>
            </div>
          </div>
        ) : (
          <div className="recommendation-grid">
            {recommendations.map(
              (recommendation, index) => {
                const recommendationKey =
                  `${recommendation.title}-${recommendation.author}`;

                const handleAddRecommendation =
                  () => {
                    const params =
                      new URLSearchParams({
                        title:
                          recommendation.title,
                        author:
                          recommendation.author
                      });

                    if (
                      recommendation.genre
                    ) {
                      params.set(
                        "genre",
                        recommendation.genre
                      );
                    }

                    navigate(
                      `/books/new?${params.toString()}`
                    );
                  };

                return (
                  <article
                    key={recommendationKey}
                    className="recommendation-card"
                  >
                    <button
                      type="button"
                      className="recommendation-add-button"
                      aria-label={`Add ${recommendation.title} to My Books`}
                      onClick={
                        handleAddRecommendation
                      }
                    >
                      <Plus aria-hidden="true" />
                    </button>

                    <div className="recommendation-card-top">
                      <div
                        className={`recommendation-cover recommendation-cover-${(index % 5) + 1}`}
                      >
                        <span className="recommendation-cover-letter">
                          {recommendation.title
                            .charAt(0)
                            .toUpperCase()}
                        </span>


                      </div>

                      <div className="recommendation-card-main">
                        <p className="recommendation-genre">
                          {recommendation.genre ??
                            "Uncategorized"}
                        </p>

                        <h3>
                          {recommendation.title}
                        </h3>

                        <p className="recommendation-author">
                          {recommendation.author}
                        </p>
                      </div>
                    </div>

                    <p className="recommendation-reason">
                      <span
                        className="recommendation-reason-icon"
                        aria-hidden="true"
                      >
                        <Lightbulb />
                      </span>

                      {recommendation.reason}
                    </p>
                  </article>
                );
              }
            )}
          </div>
        )}
      </section>

      {selectedBook && (
        <BookDetails
          book={selectedBook}
          isDeleting={false}
          onClose={() => {
            setSelectedBook(null);
          }}
        />
      )}
    </section>
  );
}