import type { ReadingStatus, Role } from "../generated/prisma/enums.js";

export type AIIntent =
  | "LIST_BOOKS"
  | "COUNT_BOOKS"
  | "LIST_USERS"
  | "COUNT_USERS"
  | "BOOK_SUMMARY"
  | "GENRE_STATISTICS"
  | "POPULAR_BOOKS"
  | "OWNER_STATISTICS"
  | "UNKNOWN"
  | "COMPARE_USER_LIBRARIES";

export type BookSortField =
  | "title"
  | "author"
  | "price"
  | "rating"
  | "pageCount"
  | "createdAt";

export type SortOrder =
  | "asc"
  | "desc";


export type AIQueryParameters = {
  title?: string;
  status?: ReadingStatus;
  genre?: string;
  author?: string;
  minimumPrice?: number;
  maximumPrice?: number;
  minimumRating?: number;
  maximumRating?: number;
  minimumPageCount?: number;
  maximumPageCount?: number;
  sortBy?: BookSortField;
  sortOrder?: SortOrder;
  limit?: number;
  ownerName?: string;
  firstOwnerName?: string;
  secondOwnerName?: string;
};

export type ParsedAIQuery = {
  intent: AIIntent;
  parameters: AIQueryParameters;
};

export type AIUserContext = {
  userId: number;
  role: Role;
};

export type AICommonBookResult = {
  title: string;
  author: string;
  ownerNames: string[];
};

export type AIUserResult = {
  id: number;
  name: string;
  email: string;
  role: Role;
  createdAt: string;
  bookCount: number;
};

export type AIBookResult = {
  id: number;
  title: string;
  author: string;
  genre: string | null;
  status: ReadingStatus;
  price: number | null;
  pageCount: number | null;
  rating: number | null;
};

export type AIQueryResult = {
  intent: AIIntent;
  answer: string;
  books?: AIBookResult[];
  users?: AIUserResult[];
  commonBooks?: AICommonBookResult[];
  count?: number;
  data?: unknown;
};

export type AIToolName =
  | "searchBooks"
  | "getBookStatistics"
  | "getUserStatistics"
  | "compareUserLibraries";

export type ToolDecisionSource =
  | "GEMINI"
  | "RULE_BASED";

export type ToolDecision = {
  tool: AIToolName;
  arguments: Record<string, unknown>;
  source: ToolDecisionSource;
};