import {
  afterAll,
  beforeEach,
  describe,
  expect,
  it
} from "vitest";

import {
  createBook,
  getUserBooks
} from "../../services/book.service.js";

import {
  registerUser
} from "../../services/auth.service.js";

import {
  cleanTestDatabase,
  disconnectTestDatabase
} from "./test-db.js";

describe("Book query integration", () => {
  beforeEach(async () => {
    await cleanTestDatabase();
  });

  afterAll(async () => {
    await cleanTestDatabase();
    await disconnectTestDatabase();
  });

  async function createTestLibrary() {
    const firstUser =
      await registerUser({
        name: "Sara",
        email:
          "sara.query@example.com",
        password:
          "Password123!"
      });

    const secondUser =
      await registerUser({
        name: "Anna",
        email:
          "anna.query@example.com",
        password:
          "Password123!"
      });

    await createBook({
      title: "1984",
      author: "George Orwell",
      genre: "Dystopian",
      status: "COMPLETED",
      price: 10,
      pageCount: 328,
      rating: 5,
      userId:
        firstUser.user.id
    });

    await createBook({
      title: "Animal Farm",
      author: "George Orwell",
      genre: "Dystopian",
      status: "READING",
      price: 8,
      pageCount: 112,
      rating: 4,
      userId:
        firstUser.user.id
    });

    await createBook({
      title: "The Hobbit",
      author:
        "J. R. R. Tolkien",
      genre: "Fantasy",
      status: "WANT_TO_READ",
      price: 15,
      pageCount: 310,
      rating: 4.5,
      userId:
        firstUser.user.id
    });

    await createBook({
      title: "Dune",
      author: "Frank Herbert",
      genre:
        "Science Fiction",
      status: "COMPLETED",
      price: 20,
      pageCount: 500,
      rating: 5,
      userId:
        secondUser.user.id
    });

    return {
      firstUser,
      secondUser
    };
  }

  it(
    "searches books by title without case sensitivity",
    async () => {
      const { firstUser } =
        await createTestLibrary();

      const books =
        await getUserBooks({
          userId:
            firstUser.user.id,
          search: "hobbit",
          sortBy: "createdAt",
          sortOrder: "desc"
        });

      expect(books).toHaveLength(1);

      expect(
        books[0].title
      ).toBe("The Hobbit");
    }
  );

  it(
    "searches books by author without case sensitivity",
    async () => {
      const { firstUser } =
        await createTestLibrary();

      const books =
        await getUserBooks({
          userId:
            firstUser.user.id,
          search: "orwell",
          sortBy: "title",
          sortOrder: "asc"
        });

      expect(books).toHaveLength(2);

      expect(
        books.map(
          (book) => book.title
        )
      ).toEqual([
        "1984",
        "Animal Farm"
      ]);
    }
  );

  it(
    "filters books by genre without case sensitivity",
    async () => {
      const { firstUser } =
        await createTestLibrary();

      const books =
        await getUserBooks({
          userId:
            firstUser.user.id,
          genre: "dystopian",
          sortBy: "title",
          sortOrder: "asc"
        });

      expect(books).toHaveLength(2);

      expect(
        books.every(
          (book) =>
            book.genre ===
            "Dystopian"
        )
      ).toBe(true);
    }
  );

  it(
    "filters books by reading status",
    async () => {
      const { firstUser } =
        await createTestLibrary();

      const books =
        await getUserBooks({
          userId:
            firstUser.user.id,
          status: "COMPLETED",
          sortBy: "createdAt",
          sortOrder: "desc"
        });

      expect(books).toHaveLength(1);

      expect(
        books[0].title
      ).toBe("1984");

      expect(
        books[0].status
      ).toBe("COMPLETED");
    }
  );

  it(
    "combines search, genre and status filters",
    async () => {
      const { firstUser } =
        await createTestLibrary();

      const books =
        await getUserBooks({
          userId:
            firstUser.user.id,
          search: "orwell",
          genre: "Dystopian",
          status: "READING",
          sortBy: "title",
          sortOrder: "asc"
        });

      expect(books).toHaveLength(1);

      expect(
        books[0].title
      ).toBe("Animal Farm");
    }
  );

  it(
    "sorts books by title in ascending order",
    async () => {
      const { firstUser } =
        await createTestLibrary();

      const books =
        await getUserBooks({
          userId:
            firstUser.user.id,
          sortBy: "title",
          sortOrder: "asc"
        });

      expect(
        books.map(
          (book) => book.title
        )
      ).toEqual([
        "1984",
        "Animal Farm",
        "The Hobbit"
      ]);
    }
  );

  it(
    "sorts books by rating in descending order",
    async () => {
      const { firstUser } =
        await createTestLibrary();

      const books =
        await getUserBooks({
          userId:
            firstUser.user.id,
          sortBy: "rating",
          sortOrder: "desc"
        });

      expect(
        books.map(
          (book) =>
            Number(book.rating)
        )
      ).toEqual([
        5,
        4.5,
        4
      ]);
    }
  );

  it(
    "does not return books belonging to another user",
    async () => {
      const {
        firstUser
      } = await createTestLibrary();

      const books =
        await getUserBooks({
          userId:
            firstUser.user.id,
          search: "Dune",
          sortBy: "createdAt",
          sortOrder: "desc"
        });

      expect(books).toEqual([]);
    }
  );
});