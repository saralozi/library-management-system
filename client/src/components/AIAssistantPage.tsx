import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "react-hot-toast";
import { apiClient } from "../api/apiClient";
import { useAuth } from "../context/AuthContext";
import type { AIQueryResponse, AIQueryResult } from "../types/ai";
import { getApiErrorMessage } from "../utils/getApiErrorMessage";
import "../css/ai-assistant.css";
import {
  BarChart3,
  BookCheck,
  BookOpen,
  Book,
  Bookmark,
  ChevronRight,
  CircleDollarSign,
  Library,
  Send,
  BotMessageSquare,
  Tags,
  UserRound,
  UsersRound
} from "lucide-react";

type ChatMessage = {
  id: number;
  question: string;
  result: AIQueryResult | null;
  isLoading: boolean;
};

type SummaryData = {
  total: number;
  reading: number;
  completed: number;
  wantToRead: number;
};

type GenreItem = {
  displayName: string;
  count: number;
};

type GenreStatisticsData = {
  genres: GenreItem[];
  mostCommonGenre: GenreItem | null;
};

type PopularBookItem = {
  title: string;
  author: string;
  ownerCount: number;
};

type PopularBooksData = {
  books: PopularBookItem[];
  mostPopularBook: PopularBookItem | null;
};

type OwnerItem = {
  id: number;
  name: string;
  email: string;
  bookCount: number;
};

type OwnerStatisticsData = {
  users: OwnerItem[];
  topOwner: OwnerItem | null;
};

export function AIAssistantPage() {
  const { user } = useAuth();

  const [
    question,
    setQuestion
  ] = useState("");

  const [
    messages,
    setMessages
  ] = useState<ChatMessage[]>([]);

  const [
    isSubmitting,
    setIsSubmitting
  ] = useState(false);

  const isAdmin =
    user?.role === "ADMIN";

  const exampleQuestions = useMemo(
    () =>
      isAdmin
        ? [
          "Show all registered users",
          "How many users are registered?",
          "Who owns the most books?",
          "Which user has completed the most books?",
          "Which is the most popular book?",
          "Show the five most expensive books"
        ]
        : [
          "Show my completed books",
          "What am I currently reading?",
          "How many books do I have?",
          "What is my most common genre?",
          "Show my most expensive books",
          "Give me a summary of my library"
        ],
    [isAdmin]
  );

  const handleSubmit = async (
    submittedQuestion?: string
  ) => {
    const trimmedQuestion =
      (
        submittedQuestion ??
        question
      ).trim();

    if (!trimmedQuestion) {
      toast.error(
        "Please enter a question."
      );

      return;
    }

    if (isSubmitting) {
      return;
    }

    const messageId =
      Date.now();

    setMessages(
      (currentMessages) => [
        ...currentMessages,
        {
          id: messageId,
          question:
            trimmedQuestion,
          result: null,
          isLoading: true
        }
      ]
    );

    setQuestion("");

    try {
      setIsSubmitting(true);

      const response =
        await apiClient.post<AIQueryResponse>(
          "/ai/query",
          {
            question:
              trimmedQuestion
          }
        );

      setMessages(
        (currentMessages) =>
          currentMessages.map(
            (message) =>
              message.id ===
                messageId
                ? {
                  ...message,
                  result:
                    response.data
                      .data.result,
                  isLoading: false
                }
                : message
          )
      );
    } catch (error) {
      setMessages(
        (currentMessages) =>
          currentMessages.filter(
            (message) =>
              message.id !==
              messageId
          )
      );

      toast.error(
        getApiErrorMessage(
          error,
          "Could not process your question."
        )
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="ai-page">
      <header className="ai-page-header">

        <div>

          <h1>
            AI Query Agent
          </h1>


        </div>
      </header>

      <div className="ai-chat-shell">
        <div className="ai-conversation">
          {messages.length === 0 ? (
            <EmptyConversation
              isAdmin={isAdmin}
              examples={
                exampleQuestions
              }
              onSelectQuestion={(
                example
              ) => {
                void handleSubmit(
                  example
                );
              }}
            />
          ) : (
            messages.map(
              (message) => (
                <ConversationMessage
                  key={message.id}
                  message={message}
                  isAdmin={isAdmin}
                />
              )
            )
          )}
        </div>

        <form
          className="ai-composer"
          onSubmit={(event) => {
            event.preventDefault();
            void handleSubmit();
          }}
        >
          <div className="ai-composer-main">
            <label
              htmlFor="ai-question"
              className="ai-sr-only"
            >
              Ask Folio a question
            </label>

            <textarea
              id="ai-question"
              value={question}
              rows={2}
              maxLength={500}
              placeholder={
                isAdmin
                  ? "Ask about books, users, ownership or library activity..."
                  : "Ask anything about your books..."
              }
              onChange={(event) => {
                setQuestion(
                  event.target.value
                );
              }}
              onKeyDown={(event) => {
                if (
                  event.key ===
                  "Enter" &&
                  !event.shiftKey
                ) {
                  event.preventDefault();
                  void handleSubmit();
                }
              }}
            />

            <button
              type="submit"
              className="ai-submit-button"
              disabled={
                isSubmitting ||
                !question.trim()
              }
              aria-label="Ask Folio"
            >
              {isSubmitting ? (
                "···"
              ) : (
                <Send aria-hidden="true" />
              )}
            </button>
          </div>

          <div className="ai-composer-footer">
            <span>
              Press Enter to send
            </span>

            <span>
              {question.length}/500
            </span>
          </div>
        </form>
      </div>
    </section>
  );
}

type EmptyConversationProps = {
  isAdmin: boolean;
  examples: string[];
  onSelectQuestion: (
    question: string
  ) => void;
};

function EmptyConversation({
  isAdmin,
  examples,
  onSelectQuestion
}: EmptyConversationProps) {
  return (
    <div className="ai-empty-state">
      <div className="ai-empty-illustration">
        <div className="ai-empty-book">
          <span>F</span>
        </div>

      </div>

      <div className="ai-empty-copy">
        <h2>
          What would you like to know?
        </h2>

        <p>
          {isAdmin
            ? "Explore users, library activity, popular books, ownership and system-wide statistics."
            : "Explore your reading progress, books, ratings, genres and library statistics."}
        </p>
      </div>

      <div className="ai-quick-questions">
        {examples.map(
          (example, index) => (
            <button
              key={example}
              type="button"
              className="ai-question-card"
              onClick={() => {
                onSelectQuestion(example);
              }}
            >
              <span
                className="ai-question-icon"
                aria-hidden="true"
              >
                {getQuestionIcon(
                  index,
                  isAdmin
                )}
              </span>

              <span>
                {example}
              </span>

              <span
                className="ai-question-arrow"
                aria-hidden="true"
              >
                <ChevronRight />
              </span>
            </button>
          )
        )}
      </div>
    </div>
  );
}

type ConversationMessageProps = {
  message: ChatMessage;
  isAdmin: boolean;
};

function ConversationMessage({
  message,
  isAdmin
}: ConversationMessageProps) {
  return (
    <article className="ai-message-group">
      <div className="ai-user-message-row">
        <div className="ai-user-message">
          {message.question}
        </div>
      </div>

      <div className="ai-assistant-message-row">
        <div
          className="ai-assistant-avatar"
          aria-hidden="true"
        >
          <BotMessageSquare />
        </div>

        <div className="ai-assistant-message">
          {message.isLoading ? (
            <LoadingAnswer />
          ) : message.result ? (
            <AIResult
              result={message.result}
              isAdmin={isAdmin}
            />
          ) : null}
        </div>
      </div>
    </article>
  );
}

function LoadingAnswer() {
  return (
    <div className="ai-loading-answer">
      <div className="ai-thinking-dots">
        <span />
        <span />
        <span />
      </div>

      <p>
        Folio is analyzing the
        library...
      </p>
    </div>
  );
}

type AIResultProps = {
  result: AIQueryResult;
  isAdmin: boolean;
};

function AIResult({
  result,
  isAdmin
}: AIResultProps) {
  const summaryData =
    getSummaryData(
      result.data
    );

  const genreData =
    getGenreData(
      result.data
    );

  const popularBooksData =
    getPopularBooksData(
      result.data
    );

  const ownerData =
    getOwnerData(
      result.data
    );

  return (
    <>
      <div className="ai-answer-label">
        Folio
      </div>

      <p className="ai-answer-text">
        {result.answer}
      </p>

      {result.count !==
        undefined && (
          <div className="ai-count-result">
            <strong>
              {result.count}
            </strong>

            <span>
              {result.intent ===
                "COUNT_USERS"
                ? result.count === 1
                  ? "Registered user"
                  : "Registered users"
                : result.count === 1
                  ? "Matching book"
                  : "Matching books"}
            </span>
          </div>
        )}

      {summaryData && (
        <SummaryResult
          data={summaryData}
        />
      )}

      {genreData && (
        <GenreResult
          data={genreData}
        />
      )}

      {popularBooksData && (
        <PopularBooksResult
          data={popularBooksData}
        />
      )}

      {ownerData && (
        <OwnerResult
          data={ownerData}
        />
      )}


      {result.commonBooks &&
        result.commonBooks.length > 0 && (
          <div className="ai-books-table-wrap">
            <table className="ai-result-table">
              <thead>
                <tr>
                  <th>Book</th>
                  <th>Author</th>
                  <th>Owners</th>
                </tr>
              </thead>

              <tbody>
                {result.commonBooks.map(
                  (book) => (
                    <tr
                      key={`${book.title}-${book.author}`}
                    >
                      <td>
                        <strong>
                          {book.title}
                        </strong>
                      </td>

                      <td>
                        {book.author}
                      </td>

                      <td>
                        {book.ownerNames.join(
                          ", "
                        )}
                      </td>
                    </tr>
                  )
                )}
              </tbody>
            </table>
          </div>
        )}

      {
        result.users &&
        result.users.length >
        0 && (
          <div className="ai-books-table-wrap">
            <table className="ai-result-table">
              <thead>
                <tr>
                  <th>User</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Status</th>
                  <th>Books</th>
                  <th>Registered</th>
                </tr>
              </thead>

              <tbody>
                {result.users.map(
                  (
                    libraryUser
                  ) => (
                    <tr
                      key={
                        libraryUser.id
                      }
                    >
                      <td>
                        <div className="ai-user-cell">
                          <div className="ai-user-avatar">
                            {libraryUser.name
                              .charAt(0)
                              .toUpperCase()}
                          </div>

                          <strong>
                            {
                              libraryUser.name
                            }
                          </strong>
                        </div>
                      </td>

                      <td>
                        {
                          libraryUser.email
                        }
                      </td>

                      <td>
                        <span
                          className={`ai-role-badge ai-role-${libraryUser.role.toLowerCase()}`}
                        >
                          {formatRole(
                            libraryUser.role
                          )}
                        </span>
                      </td>


                      <td>
                        {
                          libraryUser.bookCount
                        }
                      </td>

                      <td>
                        {formatDate(
                          libraryUser.createdAt
                        )}
                      </td>
                    </tr>
                  )
                )}
              </tbody>
            </table>
          </div>
        )
      }

      {result.books &&
        result.books.length >
        0 && (
          <div className="ai-books-table-wrap">
            <table className="ai-result-table">
              <thead>
                <tr>
                  <th>Book</th>
                  <th>Status</th>
                  <th>Genre</th>
                  <th>Price</th>
                  <th>Rating</th>
                  <th />
                </tr>
              </thead>

              <tbody>
                {result.books.map(
                  (book) => (
                    <tr key={book.id}>
                      <td>
                        <div className="ai-book-cell">
                          <div className="ai-book-mini-cover">
                            {book.title
                              .charAt(0)
                              .toUpperCase()}
                          </div>

                          <div>
                            <strong>
                              {book.title}
                            </strong>

                            <span>
                              {book.author}
                            </span>
                          </div>
                        </div>
                      </td>

                      <td>
                        <span
                          className={`ai-status ai-status-${book.status.toLowerCase()}`}
                        >
                          {formatStatus(
                            book.status
                          )}
                        </span>
                      </td>

                      <td>
                        {book.genre ??
                          "—"}
                      </td>

                      <td>
                        {book.price !==
                          null
                          ? `€${book.price}`
                          : "—"}
                      </td>

                      <td>
                        {book.rating !==
                          null
                          ? `${book.rating}/5`
                          : "—"}
                      </td>

                      <td>
                        {isAdmin ? (
                          <Link
                            to="/admin/books"
                            className="ai-view-link"
                          >
                            View
                          </Link>
                        ) : (
                          <Link
                            to={`/books/${book.id}`}
                            className="ai-view-link"
                          >
                            View
                          </Link>
                        )}
                      </td>
                    </tr>
                  )
                )}
              </tbody>
            </table>
          </div>
        )}
    </>
  );
}

function SummaryResult({
  data
}: {
  data: SummaryData;
}) {
  const items = [
    {
      label: "Total books",
      value: data.total,
      icon: <Library />

    },
    {
      label: "Reading",
      value: data.reading,
      icon: <BookOpen />
    },
    {
      label: "Completed",
      value: data.completed,
      icon: <BookCheck />
    },
    {
      label:
        "Want to read",
      value:
        data.wantToRead,
      icon: <Bookmark />
    }
  ];

  return (
    <div className="ai-summary-grid">
      {items.map((item) => (
        <div
          key={item.label}
          className="ai-summary-card"
        >
          <span>
            {item.icon}
          </span>

          <div>
            <strong>
              {item.value}
            </strong>

            <small>
              {item.label}
            </small>
          </div>
        </div>
      ))}
    </div>
  );
}

function GenreResult({
  data
}: {
  data: GenreStatisticsData;
}) {
  return (
    <div className="ai-ranking-list">
      {data.genres
        .slice(0, 5)
        .map(
          (
            genre,
            index
          ) => (
            <div
              key={
                genre.displayName
              }
              className="ai-ranking-row"
            >
              <span className="ai-ranking-position">
                {index + 1}
              </span>

              <strong>
                {
                  genre.displayName
                }
              </strong>

              <span>
                {genre.count}{" "}
                {genre.count === 1
                  ? "book"
                  : "books"}
              </span>
            </div>
          )
        )}
    </div>
  );
}

function PopularBooksResult({
  data
}: {
  data: PopularBooksData;
}) {
  return (
    <div className="ai-books-table-wrap">
      <table className="ai-result-table">
        <thead>
          <tr>
            <th>Book</th>
            <th>Author</th>
            <th>Owners</th>
          </tr>
        </thead>

        <tbody>
          {data.books.map(
            (book) => (
              <tr
                key={`${book.title}-${book.author}`}
              >
                <td>
                  <strong>
                    {book.title}
                  </strong>
                </td>

                <td>
                  {book.author}
                </td>

                <td>
                  {
                    book.ownerCount
                  }
                </td>
              </tr>
            )
          )}
        </tbody>
      </table>
    </div>
  );
}

function OwnerResult({
  data
}: {
  data: OwnerStatisticsData;
}) {
  return (
    <div className="ai-books-table-wrap">
      <table className="ai-result-table">
        <thead>
          <tr>
            <th>User</th>
            <th>Email</th>
            <th>Books</th>
          </tr>
        </thead>

        <tbody>
          {data.users.map(
            (
              libraryUser
            ) => (
              <tr
                key={
                  libraryUser.id
                }
              >
                <td>
                  <strong>
                    {
                      libraryUser.name
                    }
                  </strong>
                </td>

                <td>
                  {
                    libraryUser.email
                  }
                </td>

                <td>
                  {
                    libraryUser.bookCount
                  }
                </td>
              </tr>
            )
          )}
        </tbody>
      </table>
    </div>
  );
}

function getSummaryData(
  data: unknown
): SummaryData | null {
  if (
    !isObject(data) ||
    typeof data.total !==
    "number" ||
    typeof data.reading !==
    "number" ||
    typeof data.completed !==
    "number" ||
    typeof data.wantToRead !==
    "number"
  ) {
    return null;
  }

  return {
    total: data.total,
    reading: data.reading,
    completed: data.completed,
    wantToRead:
      data.wantToRead
  };
}

function getGenreData(
  data: unknown
): GenreStatisticsData | null {
  if (
    !isObject(data) ||
    !Array.isArray(
      data.genres
    )
  ) {
    return null;
  }

  return data as GenreStatisticsData;
}

function getPopularBooksData(
  data: unknown
): PopularBooksData | null {
  if (
    !isObject(data) ||
    !Array.isArray(
      data.books
    )
  ) {
    return null;
  }

  const firstBook =
    data.books[0];

  if (
    firstBook &&
    isObject(firstBook) &&
    typeof firstBook.ownerCount ===
    "number"
  ) {
    return data as PopularBooksData;
  }

  return null;
}

function getOwnerData(
  data: unknown
): OwnerStatisticsData | null {
  if (
    !isObject(data) ||
    !Array.isArray(
      data.users
    )
  ) {
    return null;
  }

  return data as OwnerStatisticsData;
}

function isObject(
  value: unknown
): value is Record<
  string,
  unknown
> {
  return (
    typeof value ===
    "object" &&
    value !== null
  );
}

function getQuestionIcon(
  index: number,
  isAdmin: boolean
) {
  const regularUserIcons = [
    <BookCheck key="completed" />,
    <BookOpen key="reading" />,
    <Library key="library" />,
    <Tags key="genre" />,
    <CircleDollarSign key="price" />,
    <BarChart3 key="summary" />
  ];

  const adminIcons = [
    <UsersRound key="users" />,
    <UserRound key="count-users" />,
    <Book key="owners" />,
    <BookCheck key="completed-users" />,
    <Library key="popular-books" />,
    <CircleDollarSign key="expensive-books" />
  ];

  const icons = isAdmin
    ? adminIcons
    : regularUserIcons;

  return (
    icons[index] ?? (
      <BotMessageSquare />
    )
  );
}

function formatStatus(
  status:
    | "WANT_TO_READ"
    | "READING"
    | "COMPLETED"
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

function formatRole(
  role:
    | "USER"
    | "ADMIN"
) {
  return role === "ADMIN"
    ? "Administrator"
    : "User";
}

function formatDate(
  value: string
) {
  const date =
    new Date(value);

  if (
    Number.isNaN(
      date.getTime()
    )
  ) {
    return "—";
  }

  return new Intl.DateTimeFormat(
    "en-GB",
    {
      day: "2-digit",
      month: "short",
      year: "numeric"
    }
  ).format(date);
}