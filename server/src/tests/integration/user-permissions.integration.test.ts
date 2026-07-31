import {afterAll, beforeEach, describe, expect, it} from "vitest";
import { prisma } from "../../config/prisma.js";
import {
  createBook,
  deleteUserBook,
  getUserBookById,
  getUserBooks,
  updateUserBook
} from "../../services/book.service.js";
import { registerUser } from "../../services/auth.service.js";
import {
  cleanTestDatabase,
  disconnectTestDatabase
} from "./test-db.js";

describe("Book permissions integration", () => {
  beforeEach(async () => {
    await cleanTestDatabase();
  });

  afterAll(async () => {
    await cleanTestDatabase();
    await disconnectTestDatabase();
  });

  it(
    "returns only books belonging to the requested user",
    async () => {
      const firstUser =
        await registerUser({
          name: "Sara",
          email:
            "sara.books@example.com",
          password:
            "Password123!"
        });

      const secondUser =
        await registerUser({
          name: "Anna",
          email:
            "anna.books@example.com",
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
        title: "The Hobbit",
        author:
          "J. R. R. Tolkien",
        genre: "Fantasy",
        status: "READING",
        userId:
          firstUser.user.id
      });

      await createBook({
        title: "Dune",
        author: "Frank Herbert",
        genre: "Science Fiction",
        status: "WANT_TO_READ",
        userId:
          secondUser.user.id
      });

      const books =
        await getUserBooks({
          userId:
            firstUser.user.id,
          sortBy: "createdAt",
          sortOrder: "desc"
        });

      expect(books).toHaveLength(2);

      expect(
        books.every(
          (book) =>
            book.userId ===
            firstUser.user.id
        )
      ).toBe(true);

      expect(
        books.map(
          (book) => book.title
        )
      ).toEqual(
        expect.arrayContaining([
          "1984",
          "The Hobbit"
        ])
      );

      expect(
        books.some(
          (book) =>
            book.title === "Dune"
        )
      ).toBe(false);
    }
  );

  it(
    "allows a user to access their own book",
    async () => {
      const user =
        await registerUser({
          name: "Sara",
          email:
            "sara-own-book@example.com",
          password:
            "Password123!"
        });

      const book =
        await createBook({
          title: "1984",
          author: "George Orwell",
          genre: "Dystopian",
          status: "COMPLETED",
          userId: user.user.id
        });

      const result =
        await getUserBookById(
          book.id,
          user.user.id
        );

      expect(result.id).toBe(
        book.id
      );

      expect(result.userId).toBe(
        user.user.id
      );
    }
  );

  it(
    "prevents a user from accessing another user's book",
    async () => {
      const firstUser =
        await registerUser({
          name: "Sara",
          email:
            "sara-no-access@example.com",
          password:
            "Password123!"
        });

      const secondUser =
        await registerUser({
          name: "Anna",
          email:
            "anna-private-book@example.com",
          password:
            "Password123!"
        });

      const secondUserBook =
        await createBook({
          title: "Dune",
          author: "Frank Herbert",
          genre: "Science Fiction",
          status: "READING",
          userId:
            secondUser.user.id
        });

      await expect(
        getUserBookById(
          secondUserBook.id,
          firstUser.user.id
        )
      ).rejects.toThrow(
        "Book not found."
      );
    }
  );

  it(
    "prevents a user from updating another user's book",
    async () => {
      const firstUser =
        await registerUser({
          name: "Sara",
          email:
            "sara-no-update@example.com",
          password:
            "Password123!"
        });

      const secondUser =
        await registerUser({
          name: "Anna",
          email:
            "anna-update-book@example.com",
          password:
            "Password123!"
        });

      const secondUserBook =
        await createBook({
          title: "Dune",
          author: "Frank Herbert",
          genre: "Science Fiction",
          status: "READING",
          userId:
            secondUser.user.id
        });

      await expect(
        updateUserBook(
          secondUserBook.id,
          firstUser.user.id,
          {
            status: "COMPLETED",
            rating: 5
          }
        )
      ).rejects.toThrow(
        "Book not found."
      );

      const unchangedBook =
        await prisma.book.findUnique({
          where: {
            id:
              secondUserBook.id
          }
        });

      expect(
        unchangedBook?.status
      ).toBe("READING");

      expect(
        unchangedBook?.rating
      ).toBeNull();
    }
  );

  it(
    "prevents a user from deleting another user's book",
    async () => {
      const firstUser =
        await registerUser({
          name: "Sara",
          email:
            "sara-no-delete@example.com",
          password:
            "Password123!"
        });

      const secondUser =
        await registerUser({
          name: "Anna",
          email:
            "anna-delete-book@example.com",
          password:
            "Password123!"
        });

      const secondUserBook =
        await createBook({
          title: "Dune",
          author: "Frank Herbert",
          genre: "Science Fiction",
          status: "READING",
          userId:
            secondUser.user.id
        });

      await expect(
        deleteUserBook(
          secondUserBook.id,
          firstUser.user.id
        )
      ).rejects.toThrow(
        "Book not found."
      );

      const databaseBook =
        await prisma.book.findUnique({
          where: {
            id:
              secondUserBook.id
          }
        });

      expect(databaseBook).not.toBeNull();
    }
  );

  it(
    "allows a user to update their own book",
    async () => {
      const user =
        await registerUser({
          name: "Sara",
          email:
            "sara-update-own@example.com",
          password:
            "Password123!"
        });

      const book =
        await createBook({
          title: "1984",
          author: "George Orwell",
          genre: "Dystopian",
          status: "READING",
          userId: user.user.id
        });

      const updatedBook =
        await updateUserBook(
          book.id,
          user.user.id,
          {
            status: "COMPLETED",
            rating: 5
          }
        );

      expect(
        updatedBook.status
      ).toBe("COMPLETED");

      expect(
        Number(updatedBook.rating)
      ).toBe(5);

      const databaseBook =
        await prisma.book.findUnique({
          where: {
            id: book.id
          }
        });

      expect(
        databaseBook?.status
      ).toBe("COMPLETED");
    }
  );

  it(
    "allows a user to delete their own book",
    async () => {
      const user =
        await registerUser({
          name: "Sara",
          email:
            "sara-delete-own@example.com",
          password:
            "Password123!"
        });

      const book =
        await createBook({
          title: "1984",
          author: "George Orwell",
          genre: "Dystopian",
          status: "COMPLETED",
          userId: user.user.id
        });

      await deleteUserBook(
        book.id,
        user.user.id
      );

      const deletedBook =
        await prisma.book.findUnique({
          where: {
            id: book.id
          }
        });

      expect(deletedBook).toBeNull();
    }
  );
});