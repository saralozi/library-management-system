import type {AIIntent,AIQueryParameters,ParsedAIQuery} from "../ai/ai.types.js";
import type {ReadingStatus} from "../generated/prisma/enums.js";

function normalizeQuestion(
  question: string
): string {
  return question
    .trim()
    .toLowerCase()
    .replace(/[?!.,]/g, " ")
    .replace(/\s+/g, " ");
}

function containsAny(
  text: string,
  phrases: string[]
): boolean {
  return phrases.some((phrase) =>
    text.includes(phrase)
  );
}

const numberWords: Record<
  string,
  number
> = {
  one: 1,
  two: 2,
  three: 3,
  four: 4,
  five: 5,
  six: 6,
  seven: 7,
  eight: 8,
  nine: 9,
  ten: 10
};

function detectLimit(
  text: string
): number | undefined {
  const numericPatterns = [
    /\btop\s+(\d+)\b/,
    /\bfirst\s+(\d+)\b/,
    /\bshow\s+(?:me\s+)?(?:the\s+)?(\d+)\b/,
    /\blist\s+(?:me\s+)?(?:the\s+)?(\d+)\b/
  ];

  for (const pattern of numericPatterns) {
    const match =
      text.match(pattern);

    if (!match) {
      continue;
    }

    const value =
      Number(match[1]);

    if (
      Number.isInteger(value) &&
      value > 0
    ) {
      return Math.min(
        value,
        50
      );
    }
  }

  for (
    const [word, value]
    of Object.entries(numberWords)
  ) {
    const patterns = [
      `top ${word}`,
      `first ${word}`,
      `show ${word}`,
      `show me ${word}`,
      `show the ${word}`,
      `show me the ${word}`,
      `list ${word}`,
      `list me ${word}`,
      `list the ${word}`,
      `list me the ${word}`
    ];

    if (
      patterns.some((pattern) =>
        text.includes(pattern)
      )
    ) {
      return value;
    }
  }

  return undefined;
}

function detectStatus(
  text: string
): ReadingStatus | undefined {
  if (
    containsAny(text, [
      "completed",
      "finished",
      "already read",
      "books i read",
      "books i have read",
      "books i completed",
      "has completed",
      "have completed"
    ])
  ) {
    return "COMPLETED";
  }

  if (
    containsAny(text, [
      "currently reading",
      "reading now",
      "in progress",
      "am i reading",
      "is reading",
      "are reading"
    ])
  ) {
    return "READING";
  }

  if (
    containsAny(text, [
      "want to read",
      "to read later",
      "unread",
      "reading list",
      "plan to read",
      "wants to read"
    ])
  ) {
    return "WANT_TO_READ";
  }

  return undefined;
}

function detectSorting(
  text: string
): Pick<
  AIQueryParameters,
  "sortBy" | "sortOrder"
> {
  if (
    containsAny(text, [
      "highest rated",
      "highest-rated",
      "best rated",
      "top rated",
      "best reviewed"
    ])
  ) {
    return {
      sortBy: "rating",
      sortOrder: "desc"
    };
  }

  if (
    containsAny(text, [
      "lowest rated",
      "worst rated"
    ])
  ) {
    return {
      sortBy: "rating",
      sortOrder: "asc"
    };
  }

  if (
    containsAny(text, [
      "most expensive",
      "highest price",
      "priciest",
      "costs the most"
    ])
  ) {
    return {
      sortBy: "price",
      sortOrder: "desc"
    };
  }

  if (
    containsAny(text, [
      "cheapest",
      "least expensive",
      "lowest price",
      "costs the least"
    ])
  ) {
    return {
      sortBy: "price",
      sortOrder: "asc"
    };
  }

  if (
    containsAny(text, [
      "longest",
      "most pages",
      "highest page count"
    ])
  ) {
    return {
      sortBy: "pageCount",
      sortOrder: "desc"
    };
  }

  if (
    containsAny(text, [
      "shortest",
      "fewest pages",
      "lowest page count"
    ])
  ) {
    return {
      sortBy: "pageCount",
      sortOrder: "asc"
    };
  }

  if (
    containsAny(text, [
      "newest",
      "recently added",
      "latest added",
      "most recently added"
    ])
  ) {
    return {
      sortBy: "createdAt",
      sortOrder: "desc"
    };
  }

  if (
    containsAny(text, [
      "oldest",
      "first added",
      "earliest added"
    ])
  ) {
    return {
      sortBy: "createdAt",
      sortOrder: "asc"
    };
  }

  if (
    containsAny(text, [
      "alphabetical",
      "title a to z",
      "title a-z"
    ])
  ) {
    return {
      sortBy: "title",
      sortOrder: "asc"
    };
  }

  return {};
}

function detectRatingFilters(
  text: string
): Pick<
  AIQueryParameters,
  "minimumRating" | "maximumRating"
> {
  const minimumMatch =
    text.match(
      /(?:rating|rated)\s+(?:above|over|greater than|at least)\s+(\d+(?:\.\d+)?)/
    );

  if (minimumMatch) {
    return {
      minimumRating:
        Number(minimumMatch[1])
    };
  }

  const maximumMatch =
    text.match(
      /(?:rating|rated)\s+(?:below|under|less than|at most)\s+(\d+(?:\.\d+)?)/
    );

  if (maximumMatch) {
    return {
      maximumRating:
        Number(maximumMatch[1])
    };
  }

  return {};
}

function detectPriceFilters(
  text: string
): Pick<
  AIQueryParameters,
  "minimumPrice" | "maximumPrice"
> {
  const maximumPatterns = [
    /(?:books?|price|cost)\s+(?:under|below|less than|at most)\s*[€$£]?\s*(\d+(?:\.\d+)?)/,
    /(?:under|below|less than|at most)\s*[€$£]?\s*(\d+(?:\.\d+)?)\s*(?:euros?|dollars?|pounds?)?/
  ];

  for (const pattern of maximumPatterns) {
    const match =
      text.match(pattern);

    if (match) {
      return {
        maximumPrice:
          Number(match[1])
      };
    }
  }

  const minimumPatterns = [
    /(?:books?|price|cost)\s+(?:over|above|more than|at least)\s*[€$£]?\s*(\d+(?:\.\d+)?)/,
    /(?:over|above|more than|at least)\s*[€$£]?\s*(\d+(?:\.\d+)?)\s*(?:euros?|dollars?|pounds?)?/
  ];

  for (const pattern of minimumPatterns) {
    const match =
      text.match(pattern);

    if (match) {
      return {
        minimumPrice:
          Number(match[1])
      };
    }
  }

  return {};
}

function detectPageCountFilters(
  text: string
): Pick<
  AIQueryParameters,
  "minimumPageCount" | "maximumPageCount"
> {
  const minimumMatch =
    text.match(
      /(?:over|above|more than|at least)\s+(\d+)\s+pages/
    );

  if (minimumMatch) {
    return {
      minimumPageCount:
        Number(minimumMatch[1])
    };
  }

  const maximumMatch =
    text.match(
      /(?:under|below|less than|at most)\s+(\d+)\s+pages/
    );

  if (maximumMatch) {
    return {
      maximumPageCount:
        Number(maximumMatch[1])
    };
  }

  return {};
}

function detectAuthor(
  text: string
): string | undefined {
  const match =
    text.match(
      /(?:by|written by)\s+([a-z\s'-]+?)(?=\s+(?:with|rated|rating|under|over|above|below|that|which|and|sorted|ordered)|$)/
    );

  const author =
    match?.[1]?.trim();

  return author || undefined;
}

function detectOwnerName(
  text: string
): string | undefined {
  const patterns = [
    /\b(?:show|list|find)\s+([a-z\s'-]+?)'s\s+books?\b/,

    /\b(?:show|list|find)\s+(?:me\s+)?(?:the\s+)?books?\s+(?:of|for|owned by)\s+([a-z\s'-]+?)(?=\s+(?:who|that|is|are|has|have|reading|completed|finished|wants|want|with|under|over|above|below)|$)/,

    /\b(?:show|list|find)\s+(?:me\s+)?(?:the\s+)?books?\s+that\s+([a-z\s'-]+?)\s+(?:is|are)\s+(?:currently\s+)?reading\b/,

    /\b(?:which|what)\s+books?\s+(?:is|are)\s+([a-z\s'-]+?)\s+(?:currently\s+)?reading\b/
  ];

  for (const pattern of patterns) {
    const match =
      text.match(pattern);

    const ownerName =
      match?.[1]?.trim();

    if (ownerName) {
      return ownerName;
    }
  }

  return undefined;
}

function detectComparisonOwners(
  text: string
): Pick<
  AIQueryParameters,
  "firstOwnerName" | "secondOwnerName"
> {
  const firstWithSecondMatch =
    text.match(
      /books?\s+(?:that\s+)?([a-z\s'-]+?)\s+(?:has|have)\s+in\s+common\s+with\s+([a-z\s'-]+?)$/
    );

  if (firstWithSecondMatch) {
    const firstOwnerName =
      firstWithSecondMatch[1].trim();

    const secondOwnerName =
      firstWithSecondMatch[2].trim();

    if (
      secondOwnerName !==
      "another user" &&
      secondOwnerName !==
      "other users" &&
      secondOwnerName !==
      "any other user"
    ) {
      return {
        firstOwnerName,
        secondOwnerName
      };
    }

    return {
      firstOwnerName
    };
  }

  const twoOwnersMatch =
    text.match(
      /books?\s+([a-z\s'-]+?)\s+and\s+([a-z\s'-]+?)\s+(?:have|has)\s+in\s+common/
    );

  if (twoOwnersMatch) {
    return {
      firstOwnerName:
        twoOwnersMatch[1].trim(),

      secondOwnerName:
        twoOwnersMatch[2].trim()
    };
  }

  return {};
}

function detectGenre(
  text: string
): string | undefined {
  const knownGenres = [
    "science fiction",
    "historical fiction",
    "young adult",
    "self development",
    "self help",
    "non fiction",
    "nonfiction",
    "dystopian",
    "technology",
    "fantasy",
    "fiction",
    "romance",
    "mystery",
    "thriller",
    "horror",
    "history",
    "biography",
    "poetry",
    "adventure",
    "classics",
    "crime"
  ];

  return knownGenres.find((genre) =>
    text.includes(genre)
  );
}


function isComparisonQuestion(
  text: string
): boolean {
  return containsAny(text, [
    "in common",
    "shared books",
    "books they share",
    "books both have",
    "same books",
    "compare libraries",
    "compare their libraries",
    "library overlap",
    "book overlap"
  ]);
}

function isCountUsersQuestion(
  text: string
): boolean {
  return (
    /\bhow many\s+(?:registered\s+)?(?:users|accounts)\b/.test(
      text
    ) ||
    /\bcount\s+(?:all\s+)?(?:registered\s+)?(?:users|accounts)\b/.test(
      text
    ) ||
    /\b(?:number|total number)\s+of\s+(?:registered\s+)?(?:users|accounts)\b/.test(
      text
    ) ||
    containsAny(text, [
      "total users",
      "total accounts",
      "user count",
      "users count",
      "account count",
      "accounts count",
      "how many people are registered"
    ])
  );
}

function isListUsersQuestion(
  text: string
): boolean {
  return (
    /\b(?:show|list|display)\s+(?:me\s+)?(?:all\s+)?(?:registered\s+)?(?:users|accounts)\b/.test(
      text
    ) ||
    containsAny(text, [
      "show user list",
      "show the user list",
      "list of users",
      "list of registered users",
      "display user list",
      "view all users",
      "view registered users"
    ])
  );
}

function isOwnerStatisticsQuestion(
  text: string
): boolean {
  return containsAny(text, [
    "who owns the most books",
    "largest library",
    "biggest library",
    "user with the most books",
    "users with the most books",
    "which user has the most books",
    "who has the most books",
    "who completed the most books",
    "who has completed the most books",
    "which user completed the most books",
    "which user has completed the most books",
    "user with the most completed books",
    "most completed books",
    "top completed reader",
    "who is reading the most books",
    "which user is reading the most books",
    "who has the most books to read"
  ]);
}

function detectIntent(
  text: string
): AIIntent {

  if (
    isComparisonQuestion(text)
  ) {
    return "COMPARE_USER_LIBRARIES";
  }

  if (
    isCountUsersQuestion(text)
  ) {
    return "COUNT_USERS";
  }

  if (
    isListUsersQuestion(text)
  ) {
    return "LIST_USERS";
  }

  if (
    isOwnerStatisticsQuestion(text)
  ) {
    return "OWNER_STATISTICS";
  }

  if (
    containsAny(text, [
      "most popular book",
      "most owned book",
      "popular books",
      "owned by most users",
      "appears in the most libraries",
      "most common book title",
      "book owned by the most users"
    ])
  ) {
    return "POPULAR_BOOKS";
  }

  if (
    containsAny(text, [
      "most common genre",
      "top genre",
      "favorite genre",
      "favourite genre",
      "genre statistics",
      "genres do i read most",
      "genre do i read most",
      "most read genre"
    ])
  ) {
    return "GENRE_STATISTICS";
  }

  if (
    containsAny(text, [
      "summary of my library",
      "summary of the library",
      "library summary",
      "reading summary",
      "overview of my books",
      "overview of the library",
      "statistics about my library",
      "statistics about the library",
      "library statistics"
    ])
  ) {
    return "BOOK_SUMMARY";
  }

  if (
    containsAny(text, [
      "how many books",
      "number of books",
      "count my books",
      "count all books",
      "count books",
      "size of my library",
      "total books",
      "total number of books"
    ])
  ) {
    return "COUNT_BOOKS";
  }

  if (
    containsAny(text, [
      "user",
      "users",
      "account",
      "accounts"
    ])
  ) {
    return "UNKNOWN";
  }

  if (
    containsAny(text, [
      "what am i currently reading",
      "show",
      "list",
      "find",
      "which books",
      "what books",
      "book",
      "books"
    ])
  ) {
    return "LIST_BOOKS";
  }

  return "UNKNOWN";
}

export function parseAIQuery(
  question: string
): ParsedAIQuery {
  const normalizedQuestion =
    normalizeQuestion(question);

  const intent =
    detectIntent(
      normalizedQuestion
    );

  if (
    intent === "UNKNOWN"
  ) {
    return {
      intent,
      parameters: {}
    };
  }

  const status =
    detectStatus(
      normalizedQuestion
    );

  const sorting =
    detectSorting(
      normalizedQuestion
    );

  const ratingFilters =
    detectRatingFilters(
      normalizedQuestion
    );

  const priceFilters =
    detectPriceFilters(
      normalizedQuestion
    );

  const pageCountFilters =
    detectPageCountFilters(
      normalizedQuestion
    );

  const genre =
    detectGenre(
      normalizedQuestion
    );

  const author =
    detectAuthor(
      normalizedQuestion
    );

  const ownerName =
    detectOwnerName(
      normalizedQuestion
    );

  const comparisonOwners =
    detectComparisonOwners(
      normalizedQuestion
    );

  const limit =
    detectLimit(
      normalizedQuestion
    );

  const parameters: AIQueryParameters = {
    ...(status
      ? {
        status
      }
      : {}),

    ...(genre
      ? {
        genre
      }
      : {}),

    ...(author
      ? {
        author
      }
      : {}),

    ...(ownerName
      ? {
        ownerName
      }
      : {}),

    ...sorting,
    ...ratingFilters,
    ...priceFilters,
    ...pageCountFilters,
    ...comparisonOwners,

    ...(limit
      ? {
        limit
      }
      : {})
  };

  return {
    intent,
    parameters
  };
}