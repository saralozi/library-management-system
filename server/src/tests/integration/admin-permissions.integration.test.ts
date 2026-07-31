import {afterAll,beforeEach,describe,expect,it} from "vitest";
import { prisma } from "../../config/prisma.js";
import { hashPassword } from "../../utils/password.js";
import {
  deleteAnyBookByAdmin,
  deleteUserByAdmin,
  getAllBooksWithOwners,
  getAllUsers,
  getUserWithBooks,
  updateAnyBookByAdmin
} from "../../services/admin.service.js";
import {
  createBook
} from "../../services/book.service.js";
import {
  registerUser
} from "../../services/auth.service.js";
import {
  cleanTestDatabase,
  disconnectTestDatabase
} from "./test-db.js";

async function createAdmin() {
  const passwordHash =
    await hashPassword(
      "AdminPassword123!"
    );

  return prisma.user.create({
    data: {
      name: "Library Admin",
      email:
        "admin.integration@example.com",
      passwordHash,
      role: "ADMIN"
    }
  });
}

describe(
  "Admin permissions integration",
  () => {
    beforeEach(async () => {
      await cleanTestDatabase();
    });

    afterAll(async () => {
      await cleanTestDatabase();
      await disconnectTestDatabase();
    });

    it(
      "returns all books with their owners",
      async () => {
        await createAdmin();

        const firstUser =
          await registerUser({
            name: "Sara",
            email:
              "sara.admin-books@example.com",
            password:
              "Password123!"
          });

        const secondUser =
          await registerUser({
            name: "Anna",
            email:
              "anna.admin-books@example.com",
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
          status: "READING",
          userId:
            secondUser.user.id
        });

        const books =
          await getAllBooksWithOwners();

        expect(books).toHaveLength(2);

        expect(
          books.map(
            (book) => book.title
          )
        ).toEqual(
          expect.arrayContaining([
            "1984",
            "Dune"
          ])
        );

        expect(
          books.every(
            (book) =>
              book.user !== null
          )
        ).toBe(true);

        const firstBook =
          books.find(
            (book) =>
              book.title === "1984"
          );

        expect(
          firstBook?.user.email
        ).toBe(
          "sara.admin-books@example.com"
        );
      }
    );

    it(
      "returns all users with their book counts",
      async () => {
        await createAdmin();

        const user =
          await registerUser({
            name: "Sara",
            email:
              "sara.admin-users@example.com",
            password:
              "Password123!"
          });

        await createBook({
          title: "1984",
          author: "George Orwell",
          genre: "Dystopian",
          status: "COMPLETED",
          userId: user.user.id
        });

        await createBook({
          title: "The Hobbit",
          author:
            "J. R. R. Tolkien",
          genre: "Fantasy",
          status: "READING",
          userId: user.user.id
        });

        const users =
          await getAllUsers();

        const sara =
          users.find(
            (libraryUser) =>
              libraryUser.email ===
              "sara.admin-users@example.com"
          );

        expect(sara).toBeDefined();

        expect(
          sara?._count.books
        ).toBe(2);
      }
    );

    it(
      "returns one user together with their books",
      async () => {
        const user =
          await registerUser({
            name: "Sara",
            email:
              "sara.details@example.com",
            password:
              "Password123!"
          });

        await createBook({
          title: "1984",
          author: "George Orwell",
          genre: "Dystopian",
          status: "COMPLETED",
          userId: user.user.id
        });

        const result =
          await getUserWithBooks(
            user.user.id
          );

        expect(result.id).toBe(
          user.user.id
        );

        expect(
          result.books
        ).toHaveLength(1);

        expect(
          result.books[0].title
        ).toBe("1984");
      }
    );

    it(
      "allows an admin to update any user's book",
      async () => {
        const user =
          await registerUser({
            name: "Sara",
            email:
              "sara.admin-update@example.com",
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
          await updateAnyBookByAdmin(
            book.id,
            {
              status: "COMPLETED",
              rating: 5
            }
          );

        expect(
          updatedBook.status
        ).toBe("COMPLETED");

        expect(
          Number(
            updatedBook.rating
          )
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
      "allows an admin to delete any user's book",
      async () => {
        const user =
          await registerUser({
            name: "Sara",
            email:
              "sara.admin-delete-book@example.com",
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

        await deleteAnyBookByAdmin(
          book.id
        );

        const deletedBook =
          await prisma.book.findUnique({
            where: {
              id: book.id
            }
          });

        expect(
          deletedBook
        ).toBeNull();
      }
    );

    it(
      "deletes another user and all of their books",
      async () => {
        const admin =
          await createAdmin();

        const user =
          await registerUser({
            name: "Sara",
            email:
              "sara.admin-delete-user@example.com",
            password:
              "Password123!"
          });

        await createBook({
          title: "1984",
          author: "George Orwell",
          genre: "Dystopian",
          status: "COMPLETED",
          userId: user.user.id
        });

        await createBook({
          title: "The Hobbit",
          author:
            "J. R. R. Tolkien",
          genre: "Fantasy",
          status: "READING",
          userId: user.user.id
        });

        await deleteUserByAdmin(
          user.user.id,
          admin.id
        );

        const deletedUser =
          await prisma.user.findUnique({
            where: {
              id: user.user.id
            }
          });

        const remainingBooks =
          await prisma.book.count({
            where: {
              userId:
                user.user.id
            }
          });

        expect(
          deletedUser
        ).toBeNull();

        expect(
          remainingBooks
        ).toBe(0);
      }
    );

    it(
      "prevents an admin from deleting their own account",
      async () => {
        const admin =
          await createAdmin();

        await expect(
          deleteUserByAdmin(
            admin.id,
            admin.id
          )
        ).rejects.toThrow(
          "You cannot delete your own administrator account."
        );

        const existingAdmin =
          await prisma.user.findUnique({
            where: {
              id: admin.id
            }
          });

        expect(
          existingAdmin
        ).not.toBeNull();
      }
    );

    it(
      "rejects updating a book that does not exist",
      async () => {
        await expect(
          updateAnyBookByAdmin(
            999999,
            {
              rating: 5
            }
          )
        ).rejects.toThrow(
          "Book not found."
        );
      }
    );

    it(
      "rejects deleting a book that does not exist",
      async () => {
        await expect(
          deleteAnyBookByAdmin(
            999999
          )
        ).rejects.toThrow(
          "Book not found."
        );
      }
    );
  }
);