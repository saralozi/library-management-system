import {describe,expect,it} from "vitest";
import {userIdParamSchema} from "../../validators/admin.validators.js";
import { aiQuerySchema } from "../../validators/ai.validators.js";

describe("userIdParamSchema", () => {
  it("accepts and converts a valid numeric string ID", () => {
    const result =
      userIdParamSchema.safeParse({
        id: "5"
      });

    expect(result.success).toBe(true);

    if (result.success) {
      expect(result.data.id).toBe(5);
    }
  });

  it("rejects a non-numeric user ID", () => {
    const result =
      userIdParamSchema.safeParse({
        id: "abc"
      });

    expect(result.success).toBe(false);
  });

  it("rejects zero", () => {
    const result =
      userIdParamSchema.safeParse({
        id: 0
      });

    expect(result.success).toBe(false);
  });

  it("rejects a negative user ID", () => {
    const result =
      userIdParamSchema.safeParse({
        id: -2
      });

    expect(result.success).toBe(false);
  });

  it("rejects a decimal user ID", () => {
    const result =
      userIdParamSchema.safeParse({
        id: 2.5
      });

    expect(result.success).toBe(false);
  });

  it("rejects a missing user ID", () => {
    const result =
      userIdParamSchema.safeParse({});

    expect(result.success).toBe(false);
  });
});

describe("aiQuerySchema", () => {
  it("accepts and trims a valid question", () => {
    const result =
      aiQuerySchema.safeParse({
        question:
          "   Who owns the most books?   "
      });

    expect(result.success).toBe(true);

    if (result.success) {
      expect(
        result.data.question
      ).toBe(
        "Who owns the most books?"
      );
    }
  });

  it("rejects an empty question", () => {
    const result =
      aiQuerySchema.safeParse({
        question: ""
      });

    expect(result.success).toBe(false);
  });

  it("rejects a question containing only spaces", () => {
    const result =
      aiQuerySchema.safeParse({
        question: "   "
      });

    expect(result.success).toBe(false);
  });

  it("rejects a missing question", () => {
    const result =
      aiQuerySchema.safeParse({});

    expect(result.success).toBe(false);
  });

  it("accepts a question with exactly 500 characters", () => {
    const result =
      aiQuerySchema.safeParse({
        question: "a".repeat(500)
      });

    expect(result.success).toBe(true);
  });

  it("rejects a question longer than 500 characters", () => {
    const result =
      aiQuerySchema.safeParse({
        question: "a".repeat(501)
      });

    expect(result.success).toBe(false);
  });

  it("rejects a non-string question", () => {
    const result =
      aiQuerySchema.safeParse({
        question: 123
      });

    expect(result.success).toBe(false);
  });
});