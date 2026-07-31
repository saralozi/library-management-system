import {
  useEffect,
  useMemo,
  useState,
  type ReactNode
} from "react";

import {
  ArrowRight,
  BookCheck,
  BookOpen,
  Book,
  Bookmark,
  BotMessageSquare,
  Check,
  CheckCircle2,
  Clock3,
  FileQuestion,
  Gauge,
  StarOff,
  Tags,
  UserX,
  Users
} from "lucide-react";

import { Link } from "react-router-dom";
import { apiClient } from "../api/apiClient";
import { getApiErrorMessage } from "../utils/getApiErrorMessage";

import type {
  AdminDashboardResponse,
  AdminDashboardStats,
  AdminUserListItem,
  AdminUsersResponse
} from "../types/admin";

import type {
  AdminLibraryInsights,
  AdminUserInsights
} from "../types/admin-insights";


const CHART_COLORS = [
  "#075c43",
  "#2f9872",
  "#83c4a8",
  "#dda12f",
  "#efc26c",
  "#b9b9b3"
];

const STATUS_LABELS: Record<string, string> = {
  COMPLETED: "Completed",
  READING: "Currently reading",
  WANT_TO_READ: "Want to read",
  ABANDONED: "Abandoned"
};


export function AdminDashboardPage() {
  const [statistics, setStatistics] =
    useState<AdminDashboardStats | null>(null);

  const [insights, setInsights] =
    useState<AdminLibraryInsights | null>(null);

  const [users, setUsers] =
    useState<AdminUserListItem[]>([]);

  const [
    selectedUserId,
    setSelectedUserId
  ] = useState("");

  const [
    selectedUserInsights,
    setSelectedUserInsights
  ] = useState<AdminUserInsights | null>(null);

  const [isLoading, setIsLoading] =
    useState(true);

  const [
    isUserInsightsLoading,
    setIsUserInsightsLoading
  ] = useState(false);

  const [
    errorMessage,
    setErrorMessage
  ] = useState("");

  const [
    userInsightsError,
    setUserInsightsError
  ] = useState("");

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        setIsLoading(true);
        setErrorMessage("");

        const [
          dashboardResponse,
          insightsResponse,
          usersResponse
        ] = await Promise.all([
          apiClient.get<AdminDashboardResponse>(
            "/admin/dashboard"
          ),

          apiClient.get<{
            success: true;
            data: {
              insights: AdminLibraryInsights;
            };
          }>("/admin/insights"),

          apiClient.get<AdminUsersResponse>(
            "/admin/users"
          )
        ]);

        setStatistics(
          dashboardResponse.data.data.statistics
        );

        setInsights(
          insightsResponse.data.data.insights
        );

        const regularUsers =
          usersResponse.data.data.users.filter(
            (user) => user.role === "USER"
          );

        setUsers(regularUsers);
      } catch (error) {
        setErrorMessage(
          getApiErrorMessage(
            error,
            "Could not load the admin dashboard."
          )
        );
      } finally {
        setIsLoading(false);
      }
    };

    void loadDashboard();
  }, []);

  const genreDonutBackground =
    useMemo(() => {
      if (!insights) {
        return "#e8e8e2";
      }

      return createDonutGradient(
        insights.genres.map(
          (genre) => genre.percentage
        )
      );
    }, [insights]);

  const statusDonutBackground =
    useMemo(() => {
      if (!insights) {
        return "#e8e8e2";
      }

      return createDonutGradient(
        insights.readingStatuses.map(
          (status) => status.percentage
        )
      );
    }, [insights]);

  const loadSelectedUserInsights =
    async () => {
      const parsedUserId =
        Number(selectedUserId);

      if (
        !Number.isInteger(parsedUserId) ||
        parsedUserId <= 0
      ) {
        setUserInsightsError(
          "Select a user first."
        );

        return;
      }

      try {
        setIsUserInsightsLoading(true);
        setUserInsightsError("");
        setSelectedUserInsights(null);

        const response =
          await apiClient.get<{
            success: true;
            data: {
              insights: AdminUserInsights;
            };
          }>(
            `/admin/insights/users/${parsedUserId}`
          );

        setSelectedUserInsights(
          response.data.data.insights
        );
      } catch (error) {
        setUserInsightsError(
          getApiErrorMessage(
            error,
            "Could not generate insights for this user."
          )
        );
      } finally {
        setIsUserInsightsLoading(false);
      }
    };

  if (isLoading) {
    return (
      <section className="library-state">
        <div className="library-loader" />

        <h1>Admin Dashboard</h1>

        <p>Loading dashboard...</p>
      </section>
    );
  }

  if (errorMessage) {
    return (
      <section className="library-state">
        <h1>Admin Dashboard</h1>

        <p>{errorMessage}</p>
      </section>
    );
  }

  if (!statistics || !insights) {
    return (
      <section className="library-state">
        <h1>Admin Dashboard</h1>

        <p>
          Dashboard information is currently
          unavailable.
        </p>
      </section>
    );
  }

  const maximumAuthorCount =
    Math.max(
      ...insights.authors.map(
        (author) => author.count
      ),
      1
    );

  const attentionItems = [
    {
      icon: <UserX />,
      count:
        insights.needsAttention
          .usersWithNoBooks.count,
      title: "users have no books yet",
      tone: "danger" as const
    },
    {
      icon: <StarOff />,
      count:
        insights.needsAttention
          .booksWithoutRating.count,
      title: "books have no rating",
      tone: "warning" as const
    },
    {
      icon: <FileQuestion />,
      count:
        insights.needsAttention
          .booksWithoutPageCount.count,
      title: "books have no page count",
      tone: "warning" as const
    },
    {
      icon: <Clock3 />,
      count:
        insights.needsAttention
          .inactiveUsers.count,
      title: "users have been inactive",
      tone: "neutral" as const
    }
  ];

  const visibleAttentionItems =
    attentionItems.filter(
      (item) => item.count > 0
    );

  return (
    <section className="library-dashboard admin-dashboard">
      <header className="dashboard-header">
        <div>
          <h1>
            Admin <span>Dashboard</span>
          </h1>
        </div>
      </header>

      {/* Overview statistics */}

      <div className="dashboard-stat-grid admin-stat-grid">

        <DashboardStatCard
          icon={<Users />}
          iconClassName="stat-icon-green"
          label="Total users"
          value={statistics.users.total}
          description="All registered accounts"
        />
        <DashboardStatCard
          icon={<Book />}
          iconClassName="stat-icon-green"
          label="Total books"
          value={statistics.books.total}
          description="Books across all libraries"
        />

        <DashboardStatCard
          icon={<BookOpen />}
          iconClassName="stat-icon-gold"
          label="Currently reading"
          value={statistics.books.reading}
          description="Books in progress"
        />

        <DashboardStatCard
          icon={<Bookmark />}
          iconClassName="stat-icon-gold"
          label="Want to read"
          value={statistics.books.wantToRead}
          description="Books saved for later"
        />

        <DashboardStatCard
          icon={<BookCheck />}
          iconClassName="stat-icon-green"
          label="Completed"
          value={statistics.books.completed}
          description="Finished books"
        />


      </div>

      {/* Row two */}

      <div className="admin-insights-grid">
        <article className="dashboard-panel admin-insight-panel">
          <PanelHeader
            title="Most read genres"
            description={
              insights.source ===
                "COMPLETED_BOOKS"
                ? "Based on completed books"
                : "Based on all books"
            }
          />

          <div className="admin-donut-layout">
            <div
              className="admin-donut-chart"
              style={{
                background:
                  genreDonutBackground
              }}
              aria-label="Books by genre chart"
            >
              <div className="admin-donut-center">
                <strong>
                  {statistics.books.completed}
                </strong>

                <span>Completed</span>
              </div>
            </div>

            <div className="admin-chart-legend">
              {insights.genres
                .slice(0, 6)
                .map((genre, index) => (
                  <div
                    className="admin-chart-legend-row"
                    key={genre.genre}
                  >
                    <span
                      className="admin-chart-dot"
                      style={{
                        backgroundColor:
                          CHART_COLORS[
                          index %
                          CHART_COLORS.length
                          ]
                      }}
                    />

                    <span className="admin-chart-label">
                      {genre.genre}
                    </span>

                    <strong>
                      {genre.count} (
                      {genre.percentage}%)
                    </strong>
                  </div>
                ))}
            </div>
          </div>

          <div className="admin-panel-highlight">
            <div>
              <small>Top Genre</small>

              <strong>
                {insights.topGenre
                  ? `${insights.topGenre.genre} (${insights.topGenre.percentage}%)`
                  : "No genre data yet"}
              </strong>
            </div>
          </div>
        </article>

        <article className="dashboard-panel admin-insight-panel">
          <PanelHeader
            title="Most Read Authors"
            description="Top authors in completed books"
          />

          <div className="admin-horizontal-chart">
            {insights.authors.length > 0 ? (
              insights.authors.map(
                (author, index) => {
                  const width =
                    Math.max(
                      (
                        author.count /
                        maximumAuthorCount
                      ) * 100,
                      8
                    );

                  return (
                    <div
                      className="admin-bar-row"
                      key={author.author}
                    >
                      <span className="admin-bar-label">
                        {author.author}
                      </span>

                      <div className="admin-bar-track">
                        <div
                          className="admin-bar-fill"
                          style={{
                            width: `${width}%`,
                            backgroundColor:
                              CHART_COLORS[
                              index %
                              CHART_COLORS.length
                              ]
                          }}
                        />
                      </div>

                      <strong>
                        {author.count}
                      </strong>
                    </div>
                  );
                }
              )
            ) : (
              <EmptyPanelMessage message="No author data available yet." />
            )}
          </div>

          <div className="admin-panel-highlight">
            <div>
              <small>Top author</small>

              <strong>
                {insights.topAuthor
                  ? `${insights.topAuthor.author} (${insights.topAuthor.count} books)`
                  : "No author data yet"}
              </strong>
            </div>
          </div>
        </article>
      </div>

      {/* Row three */}

      <div className="admin-insights-grid">
        <article className="dashboard-panel admin-insight-panel">
          <PanelHeader
            title="Reading Status Distribution"
          />

          <div className="admin-donut-layout">
            <div
              className="admin-donut-chart"
              style={{
                background:
                  statusDonutBackground
              }}
              aria-label="Reading status distribution chart"
            >
              <div className="admin-donut-center">
                <strong>
                  {statistics.books.total}
                </strong>

                <span>Books</span>
              </div>
            </div>

            <div className="admin-chart-legend">
              {insights.readingStatuses.map(
                (status, index) => (
                  <div
                    className="admin-chart-legend-row"
                    key={status.status}
                  >
                    <span
                      className="admin-chart-dot"
                      style={{
                        backgroundColor:
                          CHART_COLORS[
                          index %
                          CHART_COLORS.length
                          ]
                      }}
                    />

                    <span className="admin-chart-label">
                      {STATUS_LABELS[
                        status.status
                      ] ?? status.status}
                    </span>

                    <strong>
                      {status.count} (
                      {status.percentage}%)
                    </strong>
                  </div>
                )
              )}
            </div>
          </div>
        </article>

        <article className="dashboard-panel admin-insight-panel">
          <PanelHeader
            title="Most Active Users"
            description="Calculated from recent library activity"
          />

          <div className="admin-active-users-list">
            {insights.activeUsers.length > 0 ? (
              insights.activeUsers
                .slice(0, 3)
                .map(
                  (user, index) => (
                    <div
                      className="admin-active-user-row"
                      key={user.id}
                    >
                      <span className="admin-user-rank">
                        {index + 1}
                      </span>

                      <span className="admin-user-avatar">
                        {getInitials(user.name)}
                      </span>

                      <div className="admin-active-user-details">
                        <strong>{user.name}</strong>

                        <small>
                          {user.completedBooks} completed
                          · {user.readingBooks} reading
                        </small>
                      </div>
                    </div>
                  )
                )
            ) : (
              <EmptyPanelMessage message="There is not enough user activity data yet." />
            )}
          </div>
        </article>
      </div>

      {/* Row four */}

      <div className="admin-insights-grid admin-final-insights-grid">
        <article className="dashboard-panel admin-user-insights-panel">
          <PanelHeader
            title="Generate Personalized Reading Insights"
          />
          <div className="admin-user-selector">
            <label
              className="sr-only"
              htmlFor="insight-user"
            >
              Select a user
            </label>

            <select
              id="insight-user"
              value={selectedUserId}
              onChange={(event) => {
                setSelectedUserId(
                  event.target.value
                );

                setSelectedUserInsights(null);
                setUserInsightsError("");
              }}
            >
              <option value="">
                Select or search a user...
              </option>

              {users.map((user) => (
                <option
                  value={user.id}
                  key={user.id}
                >
                  {user.name} — {user.email}
                </option>
              ))}
            </select>

            <button
              type="button"
              className="admin-generate-button"
              onClick={() => {
                void loadSelectedUserInsights();
              }}
              disabled={
                !selectedUserId ||
                isUserInsightsLoading
              }
            >
              {isUserInsightsLoading
                ? "Generating..."
                : "Generate Summary"}
            </button>
          </div>

          {userInsightsError && (
            <p className="admin-inline-error">
              {userInsightsError}
            </p>
          )}

          {!selectedUserInsights &&
            !isUserInsightsLoading &&
            !userInsightsError && (
              <div className="admin-insight-placeholder">
                <span aria-hidden="true">
                  <BotMessageSquare />
                </span>

                <div>
                  <strong>
                    Select a user to begin
                  </strong>

                  <p>
                    Folio will summarize their
                    reading habits and compare
                    them with the platform
                    average.
                  </p>
                </div>
              </div>
            )}

          {isUserInsightsLoading && (
            <div className="admin-insight-placeholder">
              <div className="library-loader" />

              <div>
                <strong>
                  Analysing reading habits...
                </strong>

                <p>
                  Calculating preferences and
                  platform comparisons.
                </p>
              </div>
            </div>
          )}

          {selectedUserInsights && (
            <>
              <div className="admin-ai-summary-card">
                <span
                  className="admin-ai-summary-icon"
                  aria-hidden="true"
                >
                  <BotMessageSquare />
                </span>

                <div>
                  <small>AI reading summary</small>

                  <h3>
                    {
                      selectedUserInsights.user
                        .name
                    }
                  </h3>

                  <p>
                    {
                      selectedUserInsights.summary
                    }
                  </p>
                </div>
              </div>

              <div className="admin-comparison-heading">
                <h3>
                  Comparison with Platform
                  Average
                </h3>
              </div>

              <div className="admin-comparison-grid">
                <ComparisonCard
                  icon={<Tags />}
                  label="Favorite genre"
                  userValue={
                    selectedUserInsights
                      .topGenre?.genre ?? "Unknown"
                  }
                  platformValue={
                    insights.topGenre?.genre ??
                    "Unknown"
                  }
                />

                <ComparisonCard
                  icon={<CheckCircle2 />}
                  label="Completion rate"
                  userValue={`${selectedUserInsights.statistics.completionRate}%`}
                  platformValue={`${selectedUserInsights.comparison.completionRate.platformValue ?? 0}%`}
                />

                <ComparisonCard
                  icon={<BookCheck />}
                  label="Completed books"
                  userValue={
                    selectedUserInsights
                      .statistics.completedBooks
                  }
                  platformValue={
                    selectedUserInsights
                      .comparison.completedBooks
                      .platformValue ?? 0
                  }
                />

                <ComparisonCard
                  icon={<Gauge />}
                  label="Average book length"
                  userValue={
                    selectedUserInsights
                      .statistics.averagePageCount !==
                      null
                      ? `${selectedUserInsights.statistics.averagePageCount} pages`
                      : "Unknown"
                  }
                  platformValue={
                    selectedUserInsights
                      .comparison.averagePageCount
                      .platformValue !== null
                      ? `${selectedUserInsights.comparison.averagePageCount.platformValue} pages`
                      : "Unknown"
                  }
                />
              </div>
            </>
          )}
        </article>

        <article className="dashboard-panel admin-attention-panel">
          <PanelHeader title="Needs Attention" />

          {visibleAttentionItems.length > 0 ? (
            <div className="admin-attention-list">
              {visibleAttentionItems.map(
                (item) => (
                  <AttentionItem
                    key={item.title}
                    icon={item.icon}
                    count={item.count}
                    title={item.title}
                    tone={item.tone}
                  />
                )
              )}
            </div>
          ) : (
            <div className="admin-attention-clear">
              <span aria-hidden="true">
                <Check />
              </span>

              <div>
                <strong>
                  Everything looks good
                </strong>

                <p>
                  No users or books currently
                  require attention.
                </p>
              </div>
            </div>
          )}

          <div className="admin-attention-actions">
            <Link
              to="/admin/users"
              className="admin-attention-link"
            >
              View all users
              <ArrowRight aria-hidden="true" />
            </Link>

            <Link
              to="/admin/books"
              className="admin-attention-link"
            >
              View all books
              <ArrowRight aria-hidden="true" />
            </Link>
          </div>
        </article>
      </div>
    </section>
  );
}

type DashboardStatCardProps = {
  icon: ReactNode;
  iconClassName: string;
  label: string;
  value: number;
  description: string;
};

function DashboardStatCard({
  icon,
  iconClassName,
  label,
  value,
  description
}: DashboardStatCardProps) {
  return (
    <article className="dashboard-stat-card">
      <div
        className={`stat-icon ${iconClassName}`}
        aria-hidden="true"
      >
        {icon}
      </div>

      <div>
        <p>{label}</p>

        <strong>{value}</strong>

        <span>{description}</span>
      </div>
    </article>
  );
}

type PanelHeaderProps = {
  title: string;
  description?: string;
};

function PanelHeader({
  title,
  description
}: PanelHeaderProps) {
  return (
    <header className="admin-panel-header">
      <div>
        <h2>{title}</h2>

        {description && <p>{description}</p>}
      </div>

    </header>
  );
}

type ComparisonCardProps = {
  icon: ReactNode;
  label: string;
  userValue: string | number;
  platformValue: string | number;
};

function ComparisonCard({
  icon,
  label,
  userValue,
  platformValue
}: ComparisonCardProps) {
  return (
    <article className="admin-comparison-card">
      <span
        className="admin-comparison-icon"
        aria-hidden="true"
      >
        {icon}
      </span>

      <small>{label}</small>

      <strong>{userValue}</strong>

      <p>
        Platform:{" "}
        <span>{platformValue}</span>
      </p>
    </article>
  );
}

type AttentionItemProps = {
  icon: ReactNode;
  count: number;
  title: string;
  tone: "danger" | "warning" | "neutral";
};

function AttentionItem({
  icon,
  count,
  title,
  tone
}: AttentionItemProps) {
  return (
    <div className="admin-attention-item">
      <span
        className={`admin-attention-icon admin-attention-icon-${tone}`}
        aria-hidden="true"
      >
        {icon}
      </span>

      <div>
        <h3>
          <strong>{count}</strong> {title}
        </h3>

      </div>

      <span
        className="admin-attention-arrow"
        aria-hidden="true"
      >
        <ArrowRight />
      </span>
    </div>
  );
}

function EmptyPanelMessage({
  message
}: {
  message: string;
}) {
  return (
    <div className="admin-empty-panel">
      <p>{message}</p>
    </div>
  );
}

function getInitials(name: string) {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0))
    .join("")
    .toUpperCase();
}

function createDonutGradient(
  percentages: number[]
) {
  if (
    percentages.length === 0 ||
    percentages.every(
      (percentage) => percentage === 0
    )
  ) {
    return "#e8e8e2";
  }

  let currentPosition = 0;

  const segments = percentages.map(
    (percentage, index) => {
      const start = currentPosition;
      const end =
        currentPosition + percentage;

      currentPosition = end;

      const color =
        CHART_COLORS[
        index % CHART_COLORS.length
        ];

      return `${color} ${start}% ${end}%`;
    }
  );

  if (currentPosition < 100) {
    segments.push(
      `#e8e8e2 ${currentPosition}% 100%`
    );
  }

  return `conic-gradient(${segments.join(", ")})`;
}

function getMostCommonStatus(
  statuses: AdminLibraryInsights["readingStatuses"]
) {
  if (statuses.length === 0) {
    return "No status data yet";
  }

  const mostCommon =
    statuses.reduce((current, status) =>
      status.count > current.count
        ? status
        : current
    );

  return `${STATUS_LABELS[mostCommon.status] ??
    mostCommon.status
    } (${mostCommon.percentage}%)`;
}