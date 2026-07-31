import {
  parseAIQuery
} from "../utils/ai.parser.js";

import type {
  ParsedAIQuery,
  ToolDecision
} from "./ai.types.js";

function convertParsedQueryToToolDecision(
  parsedQuery: ParsedAIQuery
): ToolDecision {
  switch (parsedQuery.intent) {
    case "LIST_BOOKS":
      return {
        tool: "searchBooks",

        arguments:
          parsedQuery.parameters,

        source: "RULE_BASED"
      };

    case "COUNT_BOOKS":
      return {
        tool: "getBookStatistics",

        arguments: {
          metric: "COUNT_BOOKS",

          status:
            parsedQuery.parameters.status
        },

        source: "RULE_BASED"
      };

    case "BOOK_SUMMARY":
      return {
        tool: "getBookStatistics",

        arguments: {
          metric: "BOOK_SUMMARY"
        },

        source: "RULE_BASED"
      };

    case "GENRE_STATISTICS":
      return {
        tool: "getBookStatistics",

        arguments: {
          metric: "TOP_GENRE"
        },

        source: "RULE_BASED"
      };

    case "POPULAR_BOOKS":
      return {
        tool: "getBookStatistics",

        arguments: {
          metric: "POPULAR_BOOK",

          limit:
            parsedQuery.parameters.limit
        },

        source: "RULE_BASED"
      };

    case "LIST_USERS":
      return {
        tool: "getUserStatistics",

        arguments: {
          metric: "LIST_USERS",

          limit:
            parsedQuery.parameters.limit
        },

        source: "RULE_BASED"
      };

    case "COUNT_USERS":
      return {
        tool: "getUserStatistics",

        arguments: {
          metric: "COUNT_USERS"
        },

        source: "RULE_BASED"
      };

    case "OWNER_STATISTICS": {
      let metric:
        | "MOST_BOOKS"
        | "MOST_COMPLETED"
        | "MOST_READING"
        | "MOST_WANT_TO_READ";

      switch (
        parsedQuery.parameters.status
      ) {
        case "COMPLETED":
          metric =
            "MOST_COMPLETED";
          break;

        case "READING":
          metric =
            "MOST_READING";
          break;

        case "WANT_TO_READ":
          metric =
            "MOST_WANT_TO_READ";
          break;

        default:
          metric =
            "MOST_BOOKS";
      }

      return {
        tool: "getUserStatistics",

        arguments: {
          metric,

          limit:
            parsedQuery.parameters.limit
        },

        source: "RULE_BASED"
      };
    }

    case "COMPARE_USER_LIBRARIES":
      return {
        tool: "compareUserLibraries",

        arguments:
          parsedQuery.parameters,

        source: "RULE_BASED"
      };

    case "UNKNOWN":
      throw new Error(
        "The question is not supported by the rule-based parser."
      );
  }
}

export function getRuleBasedToolDecision(
  question: string
): ToolDecision {
  const parsedQuery =
    parseAIQuery(question);

  return convertParsedQueryToToolDecision(
    parsedQuery
  );
}