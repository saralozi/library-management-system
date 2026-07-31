import {
  beforeEach,
  describe,
  expect,
  it,
  vi
} from "vitest";

const mocks = vi.hoisted(() => ({
  getGeminiToolDecision: vi.fn(),
  getRuleBasedToolDecision: vi.fn(),
  validateToolDecision: vi.fn(),
  executeAITool: vi.fn()
}));

vi.mock(
  "../../ai/gemini.provider.js",
  () => ({
    getGeminiToolDecision:
      mocks.getGeminiToolDecision
  })
);

vi.mock(
  "../../ai/rule-based.provider.js",
  () => ({
    getRuleBasedToolDecision:
      mocks.getRuleBasedToolDecision
  })
);

vi.mock(
  "../../ai/ai-tool.validator.js",
  () => ({
    validateToolDecision:
      mocks.validateToolDecision
  })
);

vi.mock(
  "../../ai/ai-tool.executor.js",
  () => ({
    executeAITool:
      mocks.executeAITool
  })
);

import {
  processAIQuery
} from "../../services/ai.service.js";

const user = {
  userId: 10,
  role: "USER" as const
};

beforeEach(() => {
  vi.resetAllMocks();

  vi.spyOn(
    console,
    "info"
  ).mockImplementation(() => { });

  vi.spyOn(
    console,
    "warn"
  ).mockImplementation(() => { });

  vi.spyOn(
    console,
    "error"
  ).mockImplementation(() => { });
});

beforeEach(() => {
  vi.clearAllMocks();

  vi.spyOn(
    console,
    "info"
  ).mockImplementation(() => { });

  vi.spyOn(
    console,
    "warn"
  ).mockImplementation(() => { });

  vi.spyOn(
    console,
    "error"
  ).mockImplementation(() => { });
});

describe("processAIQuery", () => {
  it(
    "returns UNKNOWN when the question is empty",
    async () => {
      const result =
        await processAIQuery(
          user,
          "   "
        );

      expect(result).toEqual({
        intent: "UNKNOWN",
        answer:
          "Please enter a question."
      });

      expect(
        mocks.getGeminiToolDecision
      ).not.toHaveBeenCalled();

      expect(
        mocks.executeAITool
      ).not.toHaveBeenCalled();
    }
  );

  it(
    "uses Gemini when Gemini returns a valid decision",
    async () => {
      const geminiDecision = {
        tool: "countBooks",
        arguments: {
          status: "COMPLETED"
        },
        source: "gemini"
      };

      const validatedDecision = {
        tool: "countBooks",
        arguments: {
          status: "COMPLETED"
        },
        source: "gemini"
      };

      const toolResult = {
        intent: "COUNT_BOOKS",
        answer:
          "You have 3 completed books.",
        count: 3
      };

      mocks.getGeminiToolDecision
        .mockResolvedValue(
          geminiDecision
        );

      mocks.validateToolDecision
        .mockReturnValue(
          validatedDecision
        );

      mocks.executeAITool
        .mockResolvedValue(
          toolResult
        );

      const result =
        await processAIQuery(
          user,
          "  How many completed books do I have?  "
        );

      expect(
        mocks.getGeminiToolDecision
      ).toHaveBeenCalledWith(
        "How many completed books do I have?",
        user
      );

      expect(
        mocks.validateToolDecision
      ).toHaveBeenCalledWith(
        geminiDecision
      );

      expect(
        mocks.getRuleBasedToolDecision
      ).not.toHaveBeenCalled();

      expect(
        mocks.executeAITool
      ).toHaveBeenCalledWith(
        validatedDecision,
        user
      );

      expect(result).toEqual(
        toolResult
      );
    }
  );

  it(
    "uses the rule-based provider when Gemini fails",
    async () => {
      const ruleBasedDecision = {
        tool: "listBooks",
        arguments: {
          status: "READING"
        },
        source: "rule-based"
      };

      const validatedDecision = {
        tool: "listBooks",
        arguments: {
          status: "READING"
        },
        source: "rule-based"
      };

      const toolResult = {
        intent: "LIST_BOOKS",
        answer:
          "I found 2 matching books.",
        books: []
      };

      mocks.getGeminiToolDecision
        .mockRejectedValue(
          new Error(
            "Gemini unavailable"
          )
        );

      mocks.getRuleBasedToolDecision
        .mockReturnValue(
          ruleBasedDecision
        );

      mocks.validateToolDecision
        .mockReturnValue(
          validatedDecision
        );

      mocks.executeAITool
        .mockResolvedValue(
          toolResult
        );

      const result =
        await processAIQuery(
          user,
          "Show my reading books"
        );

      expect(
        mocks.getGeminiToolDecision
      ).toHaveBeenCalled();

      expect(
        mocks.getRuleBasedToolDecision
      ).toHaveBeenCalledWith(
        "Show my reading books"
      );

      expect(
        mocks.validateToolDecision
      ).toHaveBeenCalledWith(
        ruleBasedDecision
      );

      expect(
        mocks.executeAITool
      ).toHaveBeenCalledWith(
        validatedDecision,
        user
      );

      expect(result).toEqual(
        toolResult
      );
    }
  );

  it(
    "uses fallback when Gemini decision validation fails",
    async () => {
      const invalidGeminiDecision = {
        tool: "unknownTool",
        arguments: {},
        source: "gemini"
      };

      const ruleBasedDecision = {
        tool: "countBooks",
        arguments: {},
        source: "rule-based"
      };

      const validatedRuleDecision = {
        tool: "countBooks",
        arguments: {},
        source: "rule-based"
      };

      mocks.getGeminiToolDecision
        .mockResolvedValue(
          invalidGeminiDecision
        );

      mocks.validateToolDecision
        .mockImplementationOnce(
          () => {
            throw new Error(
              "Invalid Gemini decision"
            );
          }
        )
        .mockReturnValueOnce(
          validatedRuleDecision
        );

      mocks.getRuleBasedToolDecision
        .mockReturnValue(
          ruleBasedDecision
        );

      mocks.executeAITool
        .mockResolvedValue({
          intent: "COUNT_BOOKS",
          answer:
            "You have 4 books.",
          count: 4
        });

      const result =
        await processAIQuery(
          user,
          "How many books do I have?"
        );

      expect(
        mocks.getRuleBasedToolDecision
      ).toHaveBeenCalled();

      expect(result.intent).toBe(
        "COUNT_BOOKS"
      );
    }
  );

  it(
    "returns UNKNOWN when both Gemini and the fallback fail",
    async () => {
      mocks.getGeminiToolDecision
        .mockRejectedValue(
          new Error(
            "Gemini unavailable"
          )
        );

      mocks.getRuleBasedToolDecision
        .mockImplementation(() => {
          throw new Error(
            "Unsupported question"
          );
        });

      const result =
        await processAIQuery(
          user,
          "Tell me something unrelated"
        );

      expect(result).toEqual({
        intent: "UNKNOWN",

        answer:
          "I could not understand that question clearly. " +
          "Try asking about books, users, authors, genres, " +
          "reading status, ratings, prices, page counts, " +
          "ownership or library statistics."
      });

      expect(
        mocks.executeAITool
      ).not.toHaveBeenCalled();
    }
  );

  it(
    "returns UNKNOWN when fallback decision validation fails",
    async () => {
      mocks.getGeminiToolDecision
        .mockRejectedValue(
          new Error(
            "Gemini unavailable"
          )
        );

      mocks.getRuleBasedToolDecision
        .mockReturnValue({
          tool: "invalidTool",
          arguments: {},
          source: "rule-based"
        });

      mocks.validateToolDecision
        .mockImplementation(() => {
          throw new Error(
            "Invalid fallback decision"
          );
        });

      const result =
        await processAIQuery(
          user,
          "Unsupported input"
        );

      expect(result.intent).toBe(
        "UNKNOWN"
      );

      expect(
        mocks.executeAITool
      ).not.toHaveBeenCalled();
    }
  );

  it(
    "rethrows an error when tool execution fails",
    async () => {
      const decision = {
        tool: "countBooks",
        arguments: {},
        source: "gemini"
      };

      mocks.getGeminiToolDecision
        .mockResolvedValue(
          decision
        );

      mocks.validateToolDecision
        .mockReturnValue(
          decision
        );

      mocks.executeAITool
        .mockRejectedValue(
          new Error(
            "Database failed"
          )
        );

      await expect(
        processAIQuery(
          user,
          "How many books do I have?"
        )
      ).rejects.toThrow(
        "Database failed"
      );
    }
  );
});