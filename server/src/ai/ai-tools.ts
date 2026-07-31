import { Type, type FunctionDeclaration } from "@google/genai";

export const aiToolDeclarations: FunctionDeclaration[] = [
  {
    name: "searchBooks",
    description:
      "Search, filter, sort, and return book records. " +
      "Use this when the user asks to show, list, or find books " +
      "by title, author, genre, reading status, price, rating, " +
      "page count, or owner name. Owner-name filtering is only " +
      "available for administrators.",
    parameters: {
      type: Type.OBJECT,
      properties: {
        title: {
          type: Type.STRING,
          description:
            "Optional full or partial book title."
        },

        author: {
          type: Type.STRING,
          description:
            "Optional full or partial author name."
        },

        genre: {
          type: Type.STRING,
          description:
            "Optional book genre, such as Fantasy, History, or Science Fiction."
        },

        status: {
          type: Type.STRING,
          description:
            "Optional reading status of the book.",

          enum: [
            "READING",
            "COMPLETED",
            "WANT_TO_READ"
          ]
        },

        minimumPrice: {
          type: Type.NUMBER,
          description:
            "Optional minimum book price."
        },

        maximumPrice: {
          type: Type.NUMBER,
          description:
            "Optional maximum book price."
        },

        minimumRating: {
          type: Type.NUMBER,
          description:
            "Optional minimum rating from 0 to 5."
        },

        maximumRating: {
          type: Type.NUMBER,
          description:
            "Optional maximum rating from 0 to 5."
        },

        minimumPageCount: {
          type: Type.NUMBER,
          description:
            "Optional minimum number of pages."
        },

        maximumPageCount: {
          type: Type.NUMBER,
          description:
            "Optional maximum number of pages."
        },

        sortBy: {
          type: Type.STRING,
          description:
            "Optional book field used for sorting.",

          enum: [
            "title",
            "author",
            "price",
            "rating",
            "pageCount",
            "createdAt"
          ]
        },

        sortOrder: {
          type: Type.STRING,
          description:
            "Sort in ascending or descending order.",

          enum: [
            "asc",
            "desc"
          ]
        },

        limit: {
          type: Type.INTEGER,
          description:
            "Maximum number of books to return. Must be between 1 and 20."
        },

        ownerName: {
          type: Type.STRING,
          description:
            "The name of the user who owns the books. " +
            "Use this for administrator questions such as " +
            "'List John Demo's books' or " +
            "'Show books Elena Demo is reading'."
        }
      }
    }
  },

  {
    name: "getBookStatistics",
    description:
      "Calculate statistics or summaries about books. Use this for questions about popular books, genres, reading-status counts, or average ratings.",
    parameters: {
      type: Type.OBJECT,
      properties: {
        metric: {
          type: Type.STRING,
          description:
            "The type of book statistic requested.",

          enum: [
            "COUNT_BOOKS",
            "BOOK_SUMMARY",
            "TOP_GENRE",
            "POPULAR_BOOK"
          ]
        },

        status: {
          type: Type.STRING,
          description:
            "Optional reading status used to filter the statistic.",

          enum: [
            "READING",
            "COMPLETED",
            "WANT_TO_READ"
          ]
        },

        limit: {
          type: Type.INTEGER,
          description:
            "Maximum number of statistical results to return. Must be between 1 and 20."
        }
      },

      required: [
        "metric"
      ]
    }
  },

  {
    name: "getUserStatistics",
    description:
      "Calculate statistics about users and their book collections. This tool is intended for administrators.",
    parameters: {
      type: Type.OBJECT,
      properties: {
        metric: {
          type: Type.STRING,
          description:
            "The type of user statistic requested.",

          enum: [
            "LIST_USERS",
            "COUNT_USERS",
            "MOST_BOOKS",
            "MOST_COMPLETED",
            "MOST_READING",
            "MOST_WANT_TO_READ"
          ]
        },

        limit: {
          type: Type.INTEGER,
          description:
            "Maximum number of users to return. Must be between 1 and 20."
        }
      },

      required: [
        "metric"
      ]
    }
  },
  
  {
  name: "compareUserLibraries",
  description:
    "Compare the book collections of users and return books they have in common. " +
    "Use this only for administrator questions about shared books, common books, " +
    "library overlap, or comparing two users' libraries.",
  parameters: {
    type: Type.OBJECT,
    properties: {
      firstOwnerName: {
        type: Type.STRING,
        description:
          "The name of the first user whose library should be compared."
      },

      secondOwnerName: {
        type: Type.STRING,
        description:
          "Optional name of the second user. " +
          "If omitted, compare the first user's books with all other users."
      },

      limit: {
        type: Type.INTEGER,
        description:
          "Maximum number of common books to return. Must be between 1 and 50."
      }
    },

    required: [
      "firstOwnerName"
    ]
  }
}
];