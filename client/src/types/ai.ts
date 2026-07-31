import type {Book} from "./book";

export type AIIntent =
  | "LIST_BOOKS"
  | "COUNT_BOOKS"
  | "LIST_USERS"
  | "COUNT_USERS"
  | "BOOK_SUMMARY"
  | "GENRE_STATISTICS"
  | "POPULAR_BOOKS"
  | "OWNER_STATISTICS"
  | "COMPARE_USER_LIBRARIES"
  | "UNKNOWN";

export type AIUserResult = {
  id: number;
  name: string;
  email: string;
  role: "USER" | "ADMIN";
  createdAt: string;
  bookCount: number;
};

export type AICommonBookResult = {
  title: string;
  author: string;
  ownerNames: string[];
};

export type AIQueryResult = {
  intent: AIIntent;
  answer: string;
  books?: Book[];
  users?: AIUserResult[];
  commonBooks?: AICommonBookResult[];
  count?: number;
  data?: unknown;
};

export type AIQueryResponse = {
  success: true;

  data: {
    result: AIQueryResult;
  };
};