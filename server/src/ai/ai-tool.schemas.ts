import { z } from "zod";

const readingStatusSchema =
  z.enum([
    "READING",
    "COMPLETED",
    "WANT_TO_READ"
  ]);

const limitSchema =
  z.number()
    .int()
    .min(1)
    .max(50)
    .optional();

export const searchBooksArgumentsSchema =
  z.object({
    title:
      z.string()
        .trim()
        .min(1)
        .optional(),
    author:
      z.string()
        .trim()
        .min(1)
        .optional(),

    genre:
      z.string()
        .trim()
        .min(1)
        .optional(),

    status:
      readingStatusSchema
        .optional(),

    minimumPrice:
      z.number()
        .nonnegative()
        .optional(),

    maximumPrice:
      z.number()
        .nonnegative()
        .optional(),

    minimumRating:
      z.number()
        .min(0)
        .max(5)
        .optional(),

    maximumRating:
      z.number()
        .min(0)
        .max(5)
        .optional(),

    minimumPageCount:
      z.number()
        .int()
        .nonnegative()
        .optional(),

    maximumPageCount:
      z.number()
        .int()
        .nonnegative()
        .optional(),

    sortBy:
      z.enum([
        "title",
        "author",
        "price",
        "rating",
        "pageCount",
        "createdAt"
      ])
        .optional(),

    sortOrder:
      z.enum([
        "asc",
        "desc"
      ])
        .optional(),

    limit:
      limitSchema,

    ownerName:
      z.string()
        .trim()
        .min(1)
        .optional(),
  })
    .refine(
      (argumentsObject) => {
        if (
          argumentsObject.minimumPrice === undefined ||
          argumentsObject.maximumPrice === undefined
        ) {
          return true;
        }

        return (
          argumentsObject.minimumPrice <=
          argumentsObject.maximumPrice
        );
      },
      {
        message:
          "minimumPrice cannot be greater than maximumPrice.",
        path: [
          "minimumPrice"
        ]
      }
    )
    .refine(
      (argumentsObject) => {
        if (
          argumentsObject.minimumRating === undefined ||
          argumentsObject.maximumRating === undefined
        ) {
          return true;
        }

        return (
          argumentsObject.minimumRating <=
          argumentsObject.maximumRating
        );
      },
      {
        message:
          "minimumRating cannot be greater than maximumRating.",
        path: [
          "minimumRating"
        ]
      }
    )
    .refine(
      (argumentsObject) => {
        if (
          argumentsObject.minimumPageCount === undefined ||
          argumentsObject.maximumPageCount === undefined
        ) {
          return true;
        }

        return (
          argumentsObject.minimumPageCount <=
          argumentsObject.maximumPageCount
        );
      },
      {
        message:
          "minimumPageCount cannot be greater than maximumPageCount.",
        path: [
          "minimumPageCount"
        ]
      }
    );

export const bookStatisticsArgumentsSchema =
  z.object({
    metric:
      z.enum([
        "COUNT_BOOKS",
        "BOOK_SUMMARY",
        "TOP_GENRE",
        "POPULAR_BOOK"
      ]),

    status:
      readingStatusSchema
        .optional(),

    limit:
      limitSchema
  });

export const userStatisticsArgumentsSchema =
  z.object({
    metric:
      z.enum([
        "LIST_USERS",
        "COUNT_USERS",
        "MOST_BOOKS",
        "MOST_COMPLETED",
        "MOST_READING",
        "MOST_WANT_TO_READ"
      ]),

    limit:
      limitSchema
  });

export const compareUserLibrariesArgumentsSchema =
  z.object({
    firstOwnerName:
      z.string()
        .trim()
        .min(1),

    secondOwnerName:
      z.string()
        .trim()
        .min(1)
        .optional(),

    limit:
      limitSchema
  })
    .refine(
      (argumentsObject) => {
        if (!argumentsObject.secondOwnerName) {
          return true;
        }

        return (
          argumentsObject.firstOwnerName
            .toLowerCase() !==
          argumentsObject.secondOwnerName
            .toLowerCase()
        );
      },
      {
        message:
          "The two owner names must be different.",
        path: ["secondOwnerName"]
      }
    );

export type SearchBooksArguments =
  z.infer<
    typeof searchBooksArgumentsSchema
  >;

export type BookStatisticsArguments =
  z.infer<
    typeof bookStatisticsArgumentsSchema
  >;

export type UserStatisticsArguments =
  z.infer<
    typeof userStatisticsArgumentsSchema
  >;

export type CompareUserLibrariesArguments =
  z.infer<
    typeof compareUserLibrariesArgumentsSchema
  >;