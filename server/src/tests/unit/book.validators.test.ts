import { describe, expect, it } from "vitest"
import { createBookSchema, updateBookSchema, bookIdParamSchema, bookQuerySchema } from "../../validators/book.validators"

describe(
  "createBookSchema",
  () => {
    it(
      "accepts a valid book",
      () => {
        const result =
          createBookSchema.safeParse({
            title: "1984",
            author: "George Orwell",
            genre: "Dystopian",
            status: "COMPLETED",
            price: 12.99,
            pageCount: 328,
            rating: 5
          });

        expect(
          result.success
        ).toBe(true);
      }
    );

    it(
      "accepts a book without optional fields",
      () => {
        const result =
          createBookSchema.safeParse({
            title: "1984",
            author: "George Orwell",
            genre: "Dystopian",
            status: "WANT_TO_READ"
          });

        expect(
          result.success
        ).toBe(true);
      }
    );

    it(
      "rejects a missing title",
      () => {
        const result =
          createBookSchema.safeParse({
            author: "George Orwell",
            genre: "Dystopian",
            status: "COMPLETED"
          });

        expect(
          result.success
        ).toBe(false);
      }
    );

    it(
      "rejects an empty title",
      () => {
        const result =
          createBookSchema.safeParse({
            title: "   ",
            author: "George Orwell",
            genre: "Dystopian",
            status: "COMPLETED"
          });

        expect(
          result.success
        ).toBe(false);
      }
    );

    it(
      "rejects a missing author",
      () => {
        const result =
          createBookSchema.safeParse({
            title: "1984",
            genre: "Dystopian",
            status: "COMPLETED"
          });

        expect(
          result.success
        ).toBe(false);
      }
    );

    it(
      "rejects a missing genre",
      () => {
        const result =
          createBookSchema.safeParse({
            title: "1984",
            author: "George Orwell",
            status: "COMPLETED"
          });

        expect(
          result.success
        ).toBe(false);
      }
    );

    it(
      "rejects an invalid status",
      () => {
        const result =
          createBookSchema.safeParse({
            title: "1984",
            author: "George Orwell",
            genre: "Dystopian",
            status: "FINISHED"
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
          createBookSchema.safeParse({
            title: "1984",
            author: "George Orwell",
            genre: "Dystopian",
            status: "COMPLETED",
            price: -5
          });

        expect(
          result.success
        ).toBe(false);
      }
    );

    it(
      "rejects a non-integer page count",
      () => {
        const result =
          createBookSchema.safeParse({
            title: "1984",
            author: "George Orwell",
            genre: "Dystopian",
            status: "COMPLETED",
            pageCount: 328.5
          });

        expect(
          result.success
        ).toBe(false);
      }
    );

    it(
      "rejects a page count of zero",
      () => {
        const result =
          createBookSchema.safeParse({
            title: "1984",
            author: "George Orwell",
            genre: "Dystopian",
            status: "COMPLETED",
            pageCount: 0
          });

        expect(
          result.success
        ).toBe(false);
      }
    );

    it(
      "rejects a rating below zero",
      () => {
        const result =
          createBookSchema.safeParse({
            title: "1984",
            author: "George Orwell",
            genre: "Dystopian",
            status: "COMPLETED",
            rating: -1
          });

        expect(
          result.success
        ).toBe(false);
      }
    );

    it(
      "rejects a rating above five",
      () => {
        const result =
          createBookSchema.safeParse({
            title: "1984",
            author: "George Orwell",
            genre: "Dystopian",
            status: "COMPLETED",
            rating: 6
          });

        expect(
          result.success
        ).toBe(false);
      }
    );

    it(
      "coerces numeric strings into numbers",
      () => {
        const result =
          createBookSchema.safeParse({
            title: "1984",
            author: "George Orwell",
            genre: "Dystopian",
            status: "COMPLETED",
            price: "12.99",
            pageCount: "328",
            rating: "4.5"
          });

        expect(
          result.success
        ).toBe(true);

        if (result.success) {
          expect(
            result.data.price
          ).toBe(12.99);

          expect(
            result.data.pageCount
          ).toBe(328);

          expect(
            result.data.rating
          ).toBe(4.5);
        }
      }
    );
  }
);

describe(
  "updateBookSchema",
  () => {
    it(
      "accepts a valid partial update",
      () => {
        const result =
          updateBookSchema.safeParse({
            rating: 4
          });

        expect(
          result.success
        ).toBe(true);
      }
    );

    it(
      "rejects an empty update object",
      () => {
        const result =
          updateBookSchema.safeParse({});

        expect(
          result.success
        ).toBe(false);
      }
    );

    it(
      "rejects invalid values in a partial update",
      () => {
        const result =
          updateBookSchema.safeParse({
            price: -10
          });

        expect(
          result.success
        ).toBe(false);
      }
    );
  }
);

describe(
  "bookIdParamSchema",
  () => {
    it(
      "accepts a positive integer ID",
      () => {
        const result =
          bookIdParamSchema.safeParse({
            id: 5
          });

        expect(
          result.success
        ).toBe(true);
      }
    );

    it(
      "coerces a numeric string ID",
      () => {
        const result =
          bookIdParamSchema.safeParse({
            id: "5"
          });

        expect(
          result.success
        ).toBe(true);

        if (result.success) {
          expect(
            result.data.id
          ).toBe(5);
        }
      }
    );

    it(
      "rejects zero",
      () => {
        const result =
          bookIdParamSchema.safeParse({
            id: 0
          });

        expect(
          result.success
        ).toBe(false);
      }
    );

    it(
      "rejects a negative ID",
      () => {
        const result =
          bookIdParamSchema.safeParse({
            id: -1
          });

        expect(
          result.success
        ).toBe(false);
      }
    );

    it(
      "rejects a non-numeric ID",
      () => {
        const result =
          bookIdParamSchema.safeParse({
            id: "abc"
          });

        expect(
          result.success
        ).toBe(false);
      }
    );
  }
);

describe(
  "bookQuerySchema",
  () => {
    it(
      "accepts valid search filters",
      () => {
        const result =
          bookQuerySchema.safeParse({
            search: "Orwell",
            genre: "Dystopian",
            status: "COMPLETED",
            sortBy: "rating",
            sortOrder: "desc"
          });

        expect(
          result.success
        ).toBe(true);
      }
    );

    it(
      "uses default sorting values",
      () => {
        const result =
          bookQuerySchema.safeParse({});

        expect(
          result.success
        ).toBe(true);

        if (result.success) {
          expect(
            result.data.sortBy
          ).toBe("createdAt");

          expect(
            result.data.sortOrder
          ).toBe("desc");
        }
      }
    );

    it(
      "rejects an invalid query status",
      () => {
        const result =
          bookQuerySchema.safeParse({
            status: "FINISHED"
          });

        expect(
          result.success
        ).toBe(false);
      }
    );

    it(
      "rejects an invalid sort field",
      () => {
        const result =
          bookQuerySchema.safeParse({
            sortBy: "genre"
          });

        expect(
          result.success
        ).toBe(false);
      }
    );

    it(
      "rejects an invalid sort order",
      () => {
        const result =
          bookQuerySchema.safeParse({
            sortOrder: "up"
          });

        expect(
          result.success
        ).toBe(false);
      }
    );
  }
);