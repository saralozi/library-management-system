import type {ToolDecision} from "./ai.types.js";
import {searchBooksArgumentsSchema,bookStatisticsArgumentsSchema,userStatisticsArgumentsSchema,compareUserLibrariesArgumentsSchema} from "./ai-tool.schemas.js";

export function validateToolDecision(
  decision: ToolDecision
): ToolDecision {
  switch (decision.tool) {
    case "searchBooks": {
      const validatedArguments =
        searchBooksArgumentsSchema.parse(
          decision.arguments
        );

      return {
        ...decision,
        arguments: validatedArguments
      };
    }

    case "getBookStatistics": {
      const validatedArguments =
        bookStatisticsArgumentsSchema.parse(
          decision.arguments
        );

      return {
        ...decision,
        arguments: validatedArguments
      };
    }

    case "getUserStatistics": {
      const validatedArguments =
        userStatisticsArgumentsSchema.parse(
          decision.arguments
        );

      return {
        ...decision,
        arguments: validatedArguments
      };
    }

    case "compareUserLibraries": {
      const validatedArguments =
        compareUserLibrariesArgumentsSchema.parse(
          decision.arguments
        );

      return {
        ...decision,
        arguments: validatedArguments
      };
    }
  }
}