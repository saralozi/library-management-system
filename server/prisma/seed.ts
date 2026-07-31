import "dotenv/config";

import bcrypt from "bcryptjs";

import {
  PrismaPg
} from "@prisma/adapter-pg";

import {
  PrismaClient,
  ReadingStatus,
  Role
} from "../src/generated/prisma/client";

const databaseUrl =
  process.env.DATABASE_URL;

if (!databaseUrl) {
  throw new Error(
    "DATABASE_URL is missing."
  );
}

const adapter =
  new PrismaPg({
    connectionString:
      databaseUrl
  });

const prisma =
  new PrismaClient({
    adapter
  });

async function main(): Promise<void> {
  const passwordHash =
    await bcrypt.hash(
      "Password123!",
      12
    );

  /*
   * Delete books first because books
   * reference users through userId.
   */
  await prisma.book.deleteMany();
  await prisma.user.deleteMany();

  /* =========================
     Create accounts
  ========================= */

  await prisma.user.create({
    data: {
      name:
        "Library Admin",

      email:
        "admin@library.com",

      passwordHash,

      role:
        Role.ADMIN
    }
  });

  const sara =
    await prisma.user.create({
      data: {
        name:
          "Sara Lozi",

        email:
          "sara@library.com",

        passwordHash,

        role:
          Role.USER
      }
    });

  const anna =
    await prisma.user.create({
      data: {
        name:
          "Anna Demo",

        email:
          "anna@library.com",

        passwordHash,

        role:
          Role.USER
      }
    });

  const john =
    await prisma.user.create({
      data: {
        name:
          "John Demo",

        email:
          "john@library.com",

        passwordHash,

        role:
          Role.USER
      }
    });

  const elena =
    await prisma.user.create({
      data: {
        name:
          "Elena Demo",

        email:
          "elena@library.com",

        passwordHash,

        role:
          Role.USER
      }
    });

  /* =========================
     Create books
  ========================= */

  await prisma.book.createMany({
    data: [
      /* =========================
         Sara's books: 7

         Completed: 4
         Reading: 2
         Want to read: 1
      ========================= */

      {
        title:
          "Atomic Habits",

        author:
          "James Clear",

        genre:
          "Self Help",

        status:
          ReadingStatus.COMPLETED,

        price:
          18.5,

        pageCount:
          320,

        rating:
          4.7,

        userId:
          sara.id
      },
      {
        title:
          "The Hobbit",

        author:
          "J. R. R. Tolkien",

        genre:
          "Fantasy",

        status:
          ReadingStatus.COMPLETED,

        price:
          15.99,

        pageCount:
          310,

        rating:
          4.8,

        userId:
          sara.id
      },
      {
        title:
          "1984",

        author:
          "George Orwell",

        genre:
          "Fiction",

        status:
          ReadingStatus.READING,

        price:
          12.5,

        pageCount:
          328,

        rating:
          4.6,

        userId:
          sara.id
      },
      {
        title:
          "Pride and Prejudice",

        author:
          "Jane Austen",

        genre:
          "Romance",

        status:
          ReadingStatus.COMPLETED,

        price:
          13.9,

        pageCount:
          432,

        rating:
          4.5,

        userId:
          sara.id
      },
      {
        title:
          "Dune",

        author:
          "Frank Herbert",

        genre:
          "Science Fiction",

        status:
          ReadingStatus.READING,

        price:
          22.5,

        pageCount:
          688,

        rating:
          4.9,

        userId:
          sara.id
      },
      {
        title:
          "The Alchemist",

        author:
          "Paulo Coelho",

        genre:
          "Fiction",

        status:
          ReadingStatus.WANT_TO_READ,

        price:
          10.5,

        pageCount:
          208,

        rating:
          4.2,

        userId:
          sara.id
      },
      {
        title:
          "The Silent Patient",

        author:
          "Alex Michaelides",

        genre:
          "Thriller",

        status:
          ReadingStatus.COMPLETED,

        price:
          16.75,

        pageCount:
          336,

        rating:
          4.3,

        userId:
          sara.id
      },

      /* =========================
         Anna's books: 7

         Completed: 2
         Reading: 2
         Want to read: 3
      ========================= */

      {
        title:
          "Atomic Habits",

        author:
          "James Clear",

        genre:
          "Self Help",

        status:
          ReadingStatus.READING,

        price:
          17,

        pageCount:
          320,

        rating:
          4.5,

        userId:
          anna.id
      },
      {
        title:
          "The Hobbit",

        author:
          "J. R. R. Tolkien",

        genre:
          "Fantasy",

        status:
          ReadingStatus.WANT_TO_READ,

        price:
          14.5,

        pageCount:
          310,

        rating:
          4.7,

        userId:
          anna.id
      },
      {
        title:
          "1984",

        author:
          "George Orwell",

        genre:
          "Fiction",

        status:
          ReadingStatus.COMPLETED,

        price:
          11.99,

        pageCount:
          328,

        rating:
          4.8,

        userId:
          anna.id
      },
      {
        title:
          "The Alchemist",

        author:
          "Paulo Coelho",

        genre:
          "Fiction",

        status:
          ReadingStatus.COMPLETED,

        price:
          9.99,

        pageCount:
          208,

        rating:
          4.1,

        userId:
          anna.id
      },
      {
        title:
          "Jane Eyre",

        author:
          "Charlotte Bronte",

        genre:
          "Classics",

        status:
          ReadingStatus.READING,

        price:
          12.75,

        pageCount:
          532,

        rating:
          4.4,

        userId:
          anna.id
      },
      {
        title:
          "The Shining",

        author:
          "Stephen King",

        genre:
          "Horror",

        status:
          ReadingStatus.WANT_TO_READ,

        price:
          19.5,

        pageCount:
          497,

        rating:
          4.6,

        userId:
          anna.id
      },
      {
        title:
          "Gone Girl",

        author:
          "Gillian Flynn",

        genre:
          "Mystery",

        status:
          ReadingStatus.WANT_TO_READ,

        price:
          15.25,

        pageCount:
          432,

        rating:
          4.3,

        userId:
          anna.id
      },

      /* =========================
         John's books: 7

         Completed: 1
         Reading: 4
         Want to read: 2
      ========================= */

      {
        title:
          "The Hobbit",

        author:
          "J. R. R. Tolkien",

        genre:
          "Fantasy",

        status:
          ReadingStatus.READING,

        price:
          16.5,

        pageCount:
          310,

        rating:
          4.9,

        userId:
          john.id
      },
      {
        title:
          "1984",

        author:
          "George Orwell",

        genre:
          "Fiction",

        status:
          ReadingStatus.READING,

        price:
          13,

        pageCount:
          328,

        rating:
          4.5,

        userId:
          john.id
      },
      {
        title:
          "Dune",

        author:
          "Frank Herbert",

        genre:
          "Science Fiction",

        status:
          ReadingStatus.COMPLETED,

        price:
          21,

        pageCount:
          688,

        rating:
          4.8,

        userId:
          john.id
      },
      {
        title:
          "The Martian",

        author:
          "Andy Weir",

        genre:
          "Science Fiction",

        status:
          ReadingStatus.READING,

        price:
          17.8,

        pageCount:
          384,

        rating:
          4.7,

        userId:
          john.id
      },
      {
        title:
          "Dracula",

        author:
          "Bram Stoker",

        genre:
          "Horror",

        status:
          ReadingStatus.WANT_TO_READ,

        price:
          11.5,

        pageCount:
          418,

        rating:
          4.2,

        userId:
          john.id
      },
      {
        title:
          "The Name of the Rose",

        author:
          "Umberto Eco",

        genre:
          "Mystery",

        status:
          ReadingStatus.READING,

        price:
          20.25,

        pageCount:
          536,

        rating:
          4.4,

        userId:
          john.id
      },
      {
        title:
          "The Little Prince",

        author:
          "Antoine de Saint-Exupery",

        genre:
          "Classics",

        status:
          ReadingStatus.WANT_TO_READ,

        price:
          8.5,

        pageCount:
          96,

        rating:
          4.6,

        userId:
          john.id
      },

      /* =========================
         Elena's books: 7

         Completed: 0
         Reading: 1
         Want to read: 6
      ========================= */

      {
        title:
          "The Hobbit",

        author:
          "J. R. R. Tolkien",

        genre:
          "Fantasy",

        status:
          ReadingStatus.WANT_TO_READ,

        price:
          15,

        pageCount:
          310,

        rating:
          4.6,

        userId:
          elena.id
      },
      {
        title:
          "Atomic Habits",

        author:
          "James Clear",

        genre:
          "Self Help",

        status:
          ReadingStatus.WANT_TO_READ,

        price:
          19,

        pageCount:
          320,

        rating:
          4.8,

        userId:
          elena.id
      },
      {
        title:
          "Dune",

        author:
          "Frank Herbert",

        genre:
          "Science Fiction",

        status:
          ReadingStatus.WANT_TO_READ,

        price:
          23.75,

        pageCount:
          688,

        rating:
          4.7,

        userId:
          elena.id
      },
      {
        title:
          "Pride and Prejudice",

        author:
          "Jane Austen",

        genre:
          "Romance",

        status:
          ReadingStatus.WANT_TO_READ,

        price:
          14.25,

        pageCount:
          432,

        rating:
          4.4,

        userId:
          elena.id
      },
      {
        title:
          "Little Women",

        author:
          "Louisa May Alcott",

        genre:
          "Classics",

        status:
          ReadingStatus.READING,

        price:
          13.5,

        pageCount:
          449,

        rating:
          4.5,

        userId:
          elena.id
      },
      {
        title:
          "The Notebook",

        author:
          "Nicholas Sparks",

        genre:
          "Romance",

        status:
          ReadingStatus.WANT_TO_READ,

        price:
          9.5,

        pageCount:
          214,

        rating:
          4,

        userId:
          elena.id
      },
      {
        title:
          "The Seven Husbands of Evelyn Hugo",

        author:
          "Taylor Jenkins Reid",

        genre:
          "Fiction",

        status:
          ReadingStatus.WANT_TO_READ,

        price:
          18.99,

        pageCount:
          400,

        rating:
          4.7,

        userId:
          elena.id
      }
    ]
  });

  /* =========================
     Seed summary
  ========================= */

  console.log(
    "Seed completed successfully."
  );

  console.log(
    "Created 1 administrator."
  );

  console.log(
    "Created 4 regular users."
  );

  console.log(
    "Created 28 books."
  );

  console.log(
    "Sample password for all accounts: Password123!"
  );

  console.log(
    "Admin email: admin@library.com"
  );

  console.log(
    "User emails: sara@library.com, anna@library.com, john@library.com, elena@library.com"
  );
}

main()
  .catch(
    (error: unknown) => {
      console.error(
        "Seed failed:",
        error
      );

      process.exitCode = 1;
    }
  )
  .finally(
    async () => {
      await prisma.$disconnect();
    }
  );