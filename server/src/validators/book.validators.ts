import { z } from "zod";
import { ReadingStatus } from "../generated/prisma/client";

export const createBookSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, "Title is required.")
    .max(200, "Title is too long."),

  author: z
    .string()
    .trim()
    .min(1, "Author is required.")
    .max(150, "Author name is too long."),

  genre: z
    .string()
    .trim()
    .min(1, "Genre is required.")
    .max(80, "Genre is too long."),

  status: z
    .enum(ReadingStatus),

  price: z
    .coerce
    .number()
    .nonnegative("Price cannot be negative.")
    .optional(),

  pageCount: z
    .coerce
    .number()
    .int("Page count must be a whole number.")
    .positive("Page count must be greater than zero.")
    .optional(),

  rating: z
    .coerce
    .number()
    .min(0, "Rating cannot be bewlo 0.")
    .max(5, "Rating cannot be above 5.")
    .optional(),

});

export const updateBookSchema = createBookSchema
  .partial()
  .refine(
    (data) => Object.keys(data).length > 0,
    {
      message: "At least one field must be supplied."
    }
  );

export const bookIdParamSchema = z.object({
  id: z.coerce.number().int().positive()
});

export const bookQuerySchema = z.object({
  search: z
    .string()
    .trim()
    .optional(),

  genre: z
    .string()
    .trim()
    .optional(),

  status: z
    .enum(ReadingStatus)
    .optional(),

  sortBy: z
    .enum([
      "createdAt",
      "title",
      "author",
      "price",
      "rating",
      "pageCount"
    ])
    .default("createdAt"),

  sortOrder: z
    .enum(["asc", "desc"])
    .default("desc")
});