import { apiClient} from "../api/apiClient";

export type GenreInsight = {
  genre: string;
  count: number;
  percentage: number;
};

export type AuthorInsight = {
  author: string;
  count: number;
};

export type ReadingStatusInsight = {
  status:
    | "WANT_TO_READ"
    | "READING"
    | "COMPLETED"
    | "ABANDONED";
  count: number;
  percentage: number;
};

export type ActiveUserInsight = {
  id: number;
  name: string;
  totalBooks: number;
  completedBooks: number;
  readingBooks: number;
  ratedBooks: number;
  recentlyUpdatedBooks: number;
  momentumScore: number;
  activityLevel:
    | "HIGHLY_ACTIVE"
    | "MODERATELY_ACTIVE"
    | "LOW_ACTIVITY"
    | "INACTIVE";
  lastActivityAt: string;
};

export type NeedsAttention = {
  usersWithNoBooks: {
    count: number;
    users: Array<{
      id: number;
      name: string;
    }>;
  };

  inactiveUsers: {
    count: number;
    users: Array<{
      id: number;
      name: string;
    }>;
  };

  booksWithoutRating: {
    count: number;
    books: Array<{
      id: number;
      title: string;
      author: string;
    }>;
  };

  booksWithoutPageCount: {
    count: number;
    books: Array<{
      id: number;
      title: string;
      author: string;
    }>;
  };
};

export type AdminLibraryInsights = {
  source: "COMPLETED_BOOKS" | "ALL_BOOKS";
  genres: GenreInsight[];
  topGenre: GenreInsight | null;
  authors: AuthorInsight[];
  topAuthor: AuthorInsight | null;
  readingStatuses: ReadingStatusInsight[];
  activeUsers: ActiveUserInsight[];
  mostActiveUser: ActiveUserInsight | null;
  needsAttention: NeedsAttention;
  platformAverages: {
    booksPerUser: number;
    completedBooksPerUser: number;
    completionRate: number;
    averageRating: number | null;
    averagePageCount: number | null;
  };
};

export type AdminUserInsights = {
  user: {
    id: number;
    name: string;
    email: string;
  };

  summary: string;

  statistics: {
    totalBooks: number;
    completedBooks: number;
    readingBooks: number;
    wantToReadBooks: number;
    abandonedBooks: number;
    completionRate: number;
    averageRating: number | null;
    averagePageCount: number | null;
    bookLengthPreference:
      | "SHORT"
      | "MEDIUM"
      | "LONG"
      | "UNKNOWN";
    momentumScore: number;
    activityLevel:
      | "HIGHLY_ACTIVE"
      | "MODERATELY_ACTIVE"
      | "LOW_ACTIVITY"
      | "INACTIVE";
    lastActivityAt: string;
  };

  topGenre: GenreInsight | null;
  topAuthor: AuthorInsight | null;

  comparison: {
    totalBooks: ComparisonValue;
    completedBooks: ComparisonValue;
    completionRate: ComparisonValue;
    averageRating: ComparisonValue;
    averagePageCount: ComparisonValue;
  };
};

type ComparisonValue = {
  userValue: number | null;
  platformValue: number | null;
  difference: number | null;
};

type ApiResponse<T> = {
  success: boolean;
  data: {
    insights: T;
  };
};

export const getAdminInsights = async () => {
  const response = await apiClient.get<
    ApiResponse<AdminLibraryInsights>
  >("/admin/insights");

  return response.data.data.insights;
};

export const getAdminUserInsights = async (
  userId: number
) => {
  const response = await apiClient.get<
    ApiResponse<AdminUserInsights>
  >(`/admin/insights/users/${userId}`);

  return response.data.data.insights;
};