import {describe,expect,it} from "vitest";
import {bookStatisticsArgumentsSchema,
    compareUserLibrariesArgumentsSchema,
    searchBooksArgumentsSchema,
    userStatisticsArgumentsSchema} 
    from "../../ai/ai-tool.schemas.js";

describe(
  "compareUserLibrariesArgumentsSchema",
  () => {
    it(
      "accepts two different owner names",
      () => {
        const result =
          compareUserLibrariesArgumentsSchema.safeParse({
            firstOwnerName:
              "Anna",

            secondOwnerName:
              "John",

            limit:
              10
          });

        expect(
          result.success
        ).toBe(true);
      }
    );

    it(
      "accepts only the first owner name",
      () => {
        const result =
          compareUserLibrariesArgumentsSchema.safeParse({
            firstOwnerName:
              "Anna"
          });

        expect(
          result.success
        ).toBe(true);
      }
    );

    it(
      "rejects a missing first owner name",
      () => {
        const result =
          compareUserLibrariesArgumentsSchema.safeParse({
            secondOwnerName:
              "John"
          });

        expect(
          result.success
        ).toBe(false);
      }
    );

    it(
      "rejects two identical owner names",
      () => {
        const result =
          compareUserLibrariesArgumentsSchema.safeParse({
            firstOwnerName:
              "Anna",

            secondOwnerName:
              "anna"
          });

        expect(
          result.success
        ).toBe(false);
      }
    );

    it(
      "rejects an empty first owner name",
      () => {
        const result =
          compareUserLibrariesArgumentsSchema.safeParse({
            firstOwnerName:
              "   "
          });

        expect(
          result.success
        ).toBe(false);
      }
    );

    it(
      "rejects a limit greater than 50",
      () => {
        const result =
          compareUserLibrariesArgumentsSchema.safeParse({
            firstOwnerName:
              "Anna",

            limit:
              51
          });

        expect(
          result.success
        ).toBe(false);
      }
    );
  }
);

describe(
  "searchBooksArgumentsSchema",
  () => {
    it(
      "accepts valid book-search filters",
      () => {
        const result =
          searchBooksArgumentsSchema.safeParse({
            genre:
              "Fantasy",

            status:
              "COMPLETED",

            minimumRating:
              4,

            sortBy:
              "rating",

            sortOrder:
              "desc",

            limit:
              5
          });

        expect(
          result.success
        ).toBe(true);
      }
    );

    it(
      "rejects an invalid reading status",
      () => {
        const result =
          searchBooksArgumentsSchema.safeParse({
            status:
              "FINISHED"
          });

        expect(
          result.success
        ).toBe(false);
      }
    );

    it(
      "rejects a rating greater than 5",
      () => {
        const result =
          searchBooksArgumentsSchema.safeParse({
            minimumRating:
              6
          });

        expect(
          result.success
        ).toBe(false);
      }
    );

    it(
      "rejects a negative price",
      () => {
        const result =
          searchBooksArgumentsSchema.safeParse({
            minimumPrice:
              -10
          });

        expect(
          result.success
        ).toBe(false);
      }
    );

    it(
      "rejects an invalid sorting field",
      () => {
        const result =
          searchBooksArgumentsSchema.safeParse({
            sortBy:
              "genre"
          });

        expect(
          result.success
        ).toBe(false);
      }
    );
  }
);

describe(
  "bookStatisticsArgumentsSchema",
  () => {
    it(
      "accepts the COUNT_BOOKS metric",
      () => {
        const result =
          bookStatisticsArgumentsSchema.safeParse({
            metric:
              "COUNT_BOOKS",

            status:
              "READING"
          });

        expect(
          result.success
        ).toBe(true);
      }
    );

    it(
      "accepts the POPULAR_BOOK metric",
      () => {
        const result =
          bookStatisticsArgumentsSchema.safeParse({
            metric:
              "POPULAR_BOOK",

            limit:
              5
          });

        expect(
          result.success
        ).toBe(true);
      }
    );

    it(
      "rejects an unsupported metric",
      () => {
        const result =
          bookStatisticsArgumentsSchema.safeParse({
            metric:
              "AVERAGE_PRICE"
          });

        expect(
          result.success
        ).toBe(false);
      }
    );
  }
);

describe(
  "userStatisticsArgumentsSchema",
  () => {
    it(
      "accepts a valid user-statistics metric",
      () => {
        const result =
          userStatisticsArgumentsSchema.safeParse({
            metric:
              "MOST_BOOKS",

            limit:
              5
          });

        expect(
          result.success
        ).toBe(true);
      }
    );

    it(
      "accepts the LIST_USERS metric",
      () => {
        const result =
          userStatisticsArgumentsSchema.safeParse({
            metric:
              "LIST_USERS",

            limit:
              20
          });

        expect(
          result.success
        ).toBe(true);
      }
    );

    it(
      "rejects an unsupported user metric",
      () => {
        const result =
          userStatisticsArgumentsSchema.safeParse({
            metric:
              "MOST_ACTIVE"
          });

        expect(
          result.success
        ).toBe(false);
      }
    );
  }
);