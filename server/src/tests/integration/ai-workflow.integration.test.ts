import {
  afterAll,
  beforeEach,
  describe,
  expect,
  it,
  vi
} from "vitest";

const mocks = vi.hoisted(() => ({
  getGeminiToolDecision: vi.fn()
}));

vi.mock(
  "../../ai/gemini.provider.js",
  () => ({
    getGeminiToolDecision:
      mocks.getGeminiToolDecision
  })
);

import { prisma } from "../../config/prisma.js";

import {
  registerUser
} from "../../services/auth.service.js";

import {
  createBook
} from "../../services/book.service.js";

import {
  processAIQuery
} from "../../services/ai.service.js";

import {
  cleanTestDatabase,
  disconnectTestDatabase
} from "./test-db.js";

describe(
  "AI workflow integration",
  () => {
    beforeEach(async () => {
      await cleanTestDatabase();

      vi.clearAllMocks();

      vi.spyOn(
        console,
        "info"
      ).mockImplementation(() => {});

      vi.spyOn(
        console,
        "warn"
      ).mockImplementation(() => {});

      vi.spyOn(
        console,
        "error"
      ).mockImplementation(() => {});
    });

    afterAll(async () => {
      await cleanTestDatabase();
      await disconnectTestDatabase();

      vi.restoreAllMocks();
    });

    it(
      "answers a book-count question using a mocked Gemini decision and real database",
      async () => {
        mocks.getGeminiToolDecision
          .mockResolvedValue({
            tool: "getBookStatistics",
            arguments: {
              metric: "COUNT_BOOKS",
              status: "COMPLETED"
            },
            source: "GEMINI"
          });

        const registration =
          await registerUser({
            name: "Sara",
            email:
              "sara.ai-count@example.com",
            password:
              "Password123!"
          });

        await createBook({
          title: "1984",
          author: "George Orwell",
          genre: "Dystopian",
          status: "COMPLETED",
          userId:
            registration.user.id
        });

        await createBook({
          title: "The Hobbit",
          author:
            "J. R. R. Tolkien",
          genre: "Fantasy",
          status: "COMPLETED",
          userId:
            registration.user.id
        });

        await createBook({
          title: "Dune",
          author: "Frank Herbert",
          genre: "Science Fiction",
          status: "READING",
          userId:
            registration.user.id
        });

        const question =
          "How many completed books do I have?";

        const result =
          await processAIQuery(
            {
              userId:
                registration.user.id,
              role: "USER"
            },
            question
          );

        expect(
          mocks.getGeminiToolDecision
        ).toHaveBeenCalledWith(
          question,
          {
            userId:
              registration.user.id,
            role: "USER"
          }
        );

        expect(result.intent).toBe(
          "COUNT_BOOKS"
        );

        expect(result.count).toBe(2);

        expect(result.answer).toContain(
          "2"
        );
      }
    );

    it(
      "returns matching reading books from the user's real library",
      async () => {
        mocks.getGeminiToolDecision
          .mockResolvedValue({
            tool: "searchBooks",
            arguments: {
              status: "READING"
            },
            source: "GEMINI"
          });

        const registration =
          await registerUser({
            name: "Sara",
            email:
              "sara.ai-list@example.com",
            password:
              "Password123!"
          });

        await createBook({
          title: "1984",
          author: "George Orwell",
          genre: "Dystopian",
          status: "COMPLETED",
          userId:
            registration.user.id
        });

        await createBook({
          title: "Animal Farm",
          author: "George Orwell",
          genre: "Dystopian",
          status: "READING",
          userId:
            registration.user.id
        });

        await createBook({
          title: "The Hobbit",
          author:
            "J. R. R. Tolkien",
          genre: "Fantasy",
          status: "READING",
          userId:
            registration.user.id
        });

        const result =
          await processAIQuery(
            {
              userId:
                registration.user.id,
              role: "USER"
            },
            "Show my reading books"
          );

        expect(result.intent).toBe(
          "LIST_BOOKS"
        );

        expect(
          result.books
        ).toHaveLength(2);

        expect(
          result.books?.map(
            (book) => book.title
          )
        ).toEqual(
          expect.arrayContaining([
            "Animal Farm",
            "The Hobbit"
          ])
        );

        expect(
          result.books?.every(
            (book) =>
              book.status ===
              "READING"
          )
        ).toBe(true);
      }
    );

    it(
      "does not expose another user's books through the AI workflow",
      async () => {
        mocks.getGeminiToolDecision
          .mockResolvedValue({
            tool: "searchBooks",
            arguments: {
              status: "COMPLETED"
            },
            source: "GEMINI"
          });

        const firstUser =
          await registerUser({
            name: "Sara",
            email:
              "sara.ai-private@example.com",
            password:
              "Password123!"
          });

        const secondUser =
          await registerUser({
            name: "Anna",
            email:
              "anna.ai-private@example.com",
            password:
              "Password123!"
          });

        await createBook({
          title: "1984",
          author: "George Orwell",
          genre: "Dystopian",
          status: "COMPLETED",
          userId:
            firstUser.user.id
        });

        await createBook({
          title: "Dune",
          author: "Frank Herbert",
          genre: "Science Fiction",
          status: "COMPLETED",
          userId:
            secondUser.user.id
        });

        const result =
          await processAIQuery(
            {
              userId:
                firstUser.user.id,
              role: "USER"
            },
            "Show my completed books"
          );

        expect(result.intent).toBe(
          "LIST_BOOKS"
        );

        expect(
          result.books?.map(
            (book) => book.title
          )
        ).toEqual(["1984"]);

        expect(
          result.books?.some(
            (book) =>
              book.title === "Dune"
          )
        ).toBe(false);
      }
    );

    it(
      "returns UNKNOWN when neither Gemini nor fallback understands the question",
      async () => {
        mocks.getGeminiToolDecision
          .mockRejectedValue(
            new Error(
              "Gemini could not classify the question."
            )
          );

        const registration =
          await registerUser({
            name: "Sara",
            email:
              "sara.ai-unknown@example.com",
            password:
              "Password123!"
          });

        const result =
          await processAIQuery(
            {
              userId:
                registration.user.id,
              role: "USER"
            },
            "What is the meaning of life?"
          );

        expect(result.intent).toBe(
          "UNKNOWN"
        );

        expect(
          result.answer.toLowerCase()
        ).toContain(
          "could not understand"
        );
      }
    );

    it(
      "returns the correct database summary through the AI workflow",
      async () => {
        mocks.getGeminiToolDecision
          .mockResolvedValue({
            tool: "getBookStatistics",
            arguments: {
              metric: "BOOK_SUMMARY"
            },
            source: "GEMINI"
          });

        const registration =
          await registerUser({
            name: "Sara",
            email:
              "sara.ai-summary@example.com",
            password:
              "Password123!"
          });

        await createBook({
          title: "Book One",
          author: "Author One",
          genre: "Fantasy",
          status: "COMPLETED",
          userId:
            registration.user.id
        });

        await createBook({
          title: "Book Two",
          author: "Author Two",
          genre: "Fantasy",
          status: "READING",
          userId:
            registration.user.id
        });

        await createBook({
          title: "Book Three",
          author: "Author Three",
          genre: "Dystopian",
          status: "WANT_TO_READ",
          userId:
            registration.user.id
        });

        const result =
          await processAIQuery(
            {
              userId:
                registration.user.id,
              role: "USER"
            },
            "Give me a summary of my library"
          );

        expect(result.intent).toBe(
          "BOOK_SUMMARY"
        );

        expect(result.data).toEqual({
          total: 3,
          reading: 1,
          completed: 1,
          wantToRead: 1
        });
      }
    );

    it(
      "uses records that really exist in the test database",
      async () => {
        mocks.getGeminiToolDecision
          .mockResolvedValue({
            tool: "getBookStatistics",
            arguments: {
              metric: "COUNT_BOOKS"
            },
            source: "GEMINI"
          });

        const registration =
          await registerUser({
            name: "Sara",
            email:
              "sara.ai-database@example.com",
            password:
              "Password123!"
          });

        await createBook({
          title: "1984",
          author: "George Orwell",
          genre: "Dystopian",
          status: "COMPLETED",
          userId:
            registration.user.id
        });

        const databaseCount =
          await prisma.book.count({
            where: {
              userId:
                registration.user.id
            }
          });

        expect(databaseCount).toBe(1);

        const result =
          await processAIQuery(
            {
              userId:
                registration.user.id,
              role: "USER"
            },
            "How many books do I have?"
          );

        expect(result.intent).toBe(
          "COUNT_BOOKS"
        );

        expect(result.count).toBe(
          databaseCount
        );
      }
    );
  }
);