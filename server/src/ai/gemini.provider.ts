import { FunctionCallingConfigMode } from "@google/genai";
import { getGeminiClient } from "../lib/gemini.js";
import { aiToolDeclarations } from "./ai-tools.js";
import type { AIUserContext, AIToolName, ToolDecision } from "./ai.types.js";

const allowedToolNames: AIToolName[] = [
  "searchBooks",
  "getBookStatistics",
  "getUserStatistics",
  "compareUserLibraries"
];

function isAIToolName(
  value: string
): value is AIToolName {
  return allowedToolNames.includes(
    value as AIToolName
  );
}

function getToolDeclarationsForRole(
  role: AIUserContext["role"]
) {
  if (role === "ADMIN") {
    return aiToolDeclarations;
  }

  return aiToolDeclarations.filter(
    (tool) =>
      tool.name !==
      "getUserStatistics" &&
      tool.name !==
      "compareUserLibraries"
  );
}

export async function getGeminiToolDecision(
  question: string,
  context: AIUserContext
): Promise<ToolDecision> {
  const toolDeclarations =
    getToolDeclarationsForRole(
      context.role
    );

  const allowedFunctionNames =
    toolDeclarations
      .map((tool) => tool.name)
      .filter(
        (
          name
        ): name is string =>
          typeof name === "string"
      );

  const model =
    process.env.GEMINI_MODEL;

  if (!model) {
    throw new Error(
      "GEMINI_MODEL is missing from the environment variables."
    );
  }

  const geminiClient =
    getGeminiClient();

  const response =
    await geminiClient.models.generateContent({
      model,

      contents: [
        {
          role: "user",

          parts: [
            {
              text: `
You are a library query assistant.

Your job is only to understand the user's question
and select the most appropriate available tool.

Do not invent book or user information.
Do not answer from your own knowledge.
Do not generate SQL.
Do not try to access the database directly.

The authenticated user's role is:
${context.role}

User question:
${question}
              `.trim()
            }
          ]
        }
      ],

      config: {
        tools: [
          {
            functionDeclarations:
              toolDeclarations
          }
        ],

        toolConfig: {
          functionCallingConfig: {
            mode:
              FunctionCallingConfigMode.AUTO,

            // allowedFunctionNames
          }
        }
      }
    });

  const functionCall =
    response.functionCalls?.[0];

  if (!functionCall) {
    throw new Error(
      "The question is not supported by the available AI tools."
    );
  }

  const toolName =
    functionCall.name;

  if (
    !toolName ||
    !isAIToolName(toolName)
  ) {
    throw new Error(
      `Gemini returned an unsupported tool: ${toolName ?? "unknown"
      }.`
    );
  }

  const toolArguments =
    functionCall.args ?? {};

  return {
    tool: toolName,
    arguments: toolArguments,
    source: "GEMINI"
  };
}