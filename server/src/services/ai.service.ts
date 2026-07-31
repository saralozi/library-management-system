import type {AIQueryResult,AIUserContext,ToolDecision} from "../ai/ai.types.js";
import {getGeminiToolDecision} from "../ai/gemini.provider.js";
import {getRuleBasedToolDecision} from "../ai/rule-based.provider.js";
import {validateToolDecision} from "../ai/ai-tool.validator.js";
import {executeAITool} from "../ai/ai-tool.executor.js";

export async function processAIQuery(
  user: AIUserContext,
  question: string
): Promise<AIQueryResult> {
  const startedAt = Date.now();

  const trimmedQuestion = question.trim();
  if (!trimmedQuestion) {
    return {
      intent: "UNKNOWN",
      answer:
        "Please enter a question."
    };
  }

  let decision: ToolDecision;
  
  try {
    const geminiDecision =
      await getGeminiToolDecision(
        trimmedQuestion,
        user
      );

    decision = validateToolDecision(geminiDecision);

    console.info(
      "[AI_GEMINI_DECISION]",
      {
        userId:
          user.userId,
        role:
          user.role,
        question:
          trimmedQuestion,
        tool:
          decision.tool,
        arguments:
          decision.arguments,
        source:
          decision.source
      }
    );
  } catch (geminiError) {

    console.warn(
      "[AI_GEMINI_FALLBACK]",
      {
        userId:
          user.userId,
        role:
          user.role,
        question:
          trimmedQuestion,
        reason:
          geminiError instanceof Error
            ? geminiError.message
            : String(geminiError)
      }
    );

    try {
      const ruleBasedDecision =
        getRuleBasedToolDecision(
          trimmedQuestion
        );

      decision =
        validateToolDecision(
          ruleBasedDecision
        );

      console.info(
        "[AI_RULE_BASED_DECISION]",
        {
          userId:
            user.userId,
          role:
            user.role,
          question:
            trimmedQuestion,
          tool:
            decision.tool,
          arguments:
            decision.arguments,
          source:
            decision.source
        }
      );
    } catch (parserError) {
      const durationMs =
        Date.now() -
        startedAt;

      console.warn(
        "[AI_QUERY_UNSUPPORTED]",
        {
          userId:
            user.userId,
          role:
            user.role,
          question:
            trimmedQuestion,
          durationMs,
          reason:
            parserError instanceof Error
              ? parserError.message
              : String(parserError)
        }
      );

      return {
        intent: "UNKNOWN",
        answer:
          "I could not understand that question clearly. " +
          "Try asking about books, users, authors, genres, " +
          "reading status, ratings, prices, page counts, " +
          "ownership or library statistics."
      };
    }
  }

  try {
    const result =
      await executeAITool(
        decision,
        user
      );

    const durationMs =
      Date.now() -
      startedAt;

    console.info(
      "[AI_QUERY_SUCCESS]",
      {
        userId:
          user.userId,
        role:
          user.role,
        question:
          trimmedQuestion,
        source:
          decision.source,
        tool:
          decision.tool,
        intent:
          result.intent,
        durationMs
      }
    );

    return result;
  } catch (error) {
    const durationMs =
      Date.now() -
      startedAt;

    console.error(
      "[AI_QUERY_EXECUTION_ERROR]",
      {
        userId:
          user.userId,
        role:
          user.role,
        question:
          trimmedQuestion,
        source:
          decision.source,
        tool:
          decision.tool,
        durationMs,
        error:
          error instanceof Error
            ? {
                name:
                  error.name,
                message:
                  error.message,
                stack:
                  error.stack
              }
            : {
                message:
                  String(error)
              }
      }
    );

    throw error;
  }
}