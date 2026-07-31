import type { AIQueryResult, AIUserContext, ToolDecision } from "./ai.types.js";
import type { BookStatisticsArguments, SearchBooksArguments, UserStatisticsArguments, CompareUserLibrariesArguments } from "./ai-tool.schemas.js";
import { handleBookSummary, handleCountBooks, handleCountUsers, handleGenreStatistics, handleListBooks, handleListUsers, handleOwnerStatistics, handlePopularBooks, handleCompareUserLibraries} from "../services/ai.handlers.js";

async function executeSearchBooks(
  user: AIUserContext,
  argumentsObject: SearchBooksArguments
): Promise<AIQueryResult> {
  return handleListBooks(
    user,
    argumentsObject
  );
}
async function executeBookStatistics(
  user: AIUserContext,
  argumentsObject:
    BookStatisticsArguments
): Promise<AIQueryResult> {
  switch (
  argumentsObject.metric
  ) {
    case "COUNT_BOOKS":
      return handleCountBooks(
        user,
        {
          status:
            argumentsObject.status
        }
      );

    case "BOOK_SUMMARY":
      return handleBookSummary(
        user
      );

    case "TOP_GENRE":
      return handleGenreStatistics(
        user
      );

    case "POPULAR_BOOK":
      return handlePopularBooks(
        user,
        {
          limit:
            argumentsObject.limit
        }
      );
  }
}

async function executeUserStatistics(
  user: AIUserContext,
  argumentsObject:
    UserStatisticsArguments
): Promise<AIQueryResult> {
  if (user.role !== "ADMIN") {
    return {
      intent:
        "UNKNOWN",

      answer:
        "This question is available " +
        "only to administrators."
    };
  }

  switch (
  argumentsObject.metric
  ) {
    case "LIST_USERS":
      return handleListUsers(
        user,
        {
          limit:
            argumentsObject.limit
        }
      );

    case "COUNT_USERS":
      return handleCountUsers(
        user
      );

    case "MOST_BOOKS":
      return handleOwnerStatistics(
        user,
        {
          limit:
            argumentsObject.limit
        }
      );

    case "MOST_COMPLETED":
      return handleOwnerStatistics(
        user,
        {
          status:
            "COMPLETED",

          limit:
            argumentsObject.limit
        }
      );

    case "MOST_READING":
      return handleOwnerStatistics(
        user,
        {
          status:
            "READING",

          limit:
            argumentsObject.limit
        }
      );

    case "MOST_WANT_TO_READ":
      return handleOwnerStatistics(
        user,
        {
          status:
            "WANT_TO_READ",

          limit:
            argumentsObject.limit
        }
      );
  }
}

async function executeCompareUserLibraries(
  user: AIUserContext,
  argumentsObject: CompareUserLibrariesArguments
): Promise<AIQueryResult> {
  if (user.role !== "ADMIN") {
    return {
      intent: "COMPARE_USER_LIBRARIES",
      answer:
        "This question is available " +
        "only to administrators."
    };
  }

  return handleCompareUserLibraries(
    user,
    argumentsObject
  );
}

export async function executeAITool(
  decision: ToolDecision,
  user: AIUserContext
): Promise<AIQueryResult> {
  switch (decision.tool) {
    case "searchBooks":
      return executeSearchBooks(
        user,

        decision.arguments as
        SearchBooksArguments
      );

    case "getBookStatistics":
      return executeBookStatistics(
        user,

        decision.arguments as
        BookStatisticsArguments
      );

    case "getUserStatistics":
      return executeUserStatistics(
        user,

        decision.arguments as
        UserStatisticsArguments
      );

    case "compareUserLibraries":
      return executeCompareUserLibraries(
        user,
        decision.arguments as
        CompareUserLibrariesArguments
      );
  }
}