export type ReadingStatus =
  | "WANT_TO_READ"
  | "READING"
  | "COMPLETED";

export type Book = {
  id: number;
  title: string;
  author: string;
  genre: string | null;
  description: string | null;
  status: ReadingStatus;
  price: number | null;
  rating: number | null;
  pageCount: number | null;
  publishedAt: string | null;
  createdAt: string;
  updatedAt: string;
  userId: number;
};

export type BooksResponse = {
  success: true;
  data: {
    books: Book[];
  };
};

export type CreateBookInput = {
  title: string;
  author: string;
  genre?: string;
  status: ReadingStatus;
  price?: number;
  pageCount?: number;
  rating?: number;
};

export type BookResponse = {
  success: true;
  data: {
    book: Book;
  };
};