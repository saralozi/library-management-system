import {
  useMemo,
  useState
} from "react";

import {
  useNavigate,
  useSearchParams
} from "react-router-dom";

import {
  toast
} from "react-hot-toast";

import {
  apiClient
} from "../api/apiClient";

import type {
  BookResponse,
  CreateBookInput
} from "../types/book";

import type {
  BookFormValues
} from "./BookForm";

import {
  BookForm
} from "./BookForm";

import {
  getApiErrorMessage
} from "../utils/getApiErrorMessage";

export function AddBookPage() {
  const navigate =
    useNavigate();

  const [searchParams] =
    useSearchParams();

  const [
    isSubmitting,
    setIsSubmitting
  ] = useState(false);

  const initialBookValues =
    useMemo<BookFormValues>(
      () => ({
        title:
          searchParams.get("title") ?? "",

        author:
          searchParams.get("author") ?? "",

        genre:
          searchParams.get("genre") ?? "",

        status: "WANT_TO_READ",
        price: "",
        pageCount: "",
        rating: ""
      }),
      [searchParams]
    );

  const handleAddBook = async (
    values: BookFormValues
  ) => {
    const trimmedTitle =
      values.title.trim();

    const trimmedAuthor =
      values.author.trim();

    const trimmedGenre =
      values.genre.trim();

    if (!trimmedTitle) {
      toast.error(
        "Please enter a book title."
      );

      return;
    }

    if (!trimmedAuthor) {
      toast.error(
        "Please enter the author's name."
      );

      return;
    }

    const numericPrice =
      values.price === ""
        ? null
        : Number(values.price);

    const numericPageCount =
      values.pageCount === ""
        ? null
        : Number(values.pageCount);

    const numericRating =
      values.rating === ""
        ? null
        : Number(values.rating);

    if (
      numericPrice !== null &&
      (
        !Number.isFinite(
          numericPrice
        ) ||
        numericPrice < 0
      )
    ) {
      toast.error(
        "Price must be a valid non-negative number."
      );

      return;
    }

    if (
      numericPageCount !== null &&
      (
        !Number.isInteger(
          numericPageCount
        ) ||
        numericPageCount < 1
      )
    ) {
      toast.error(
        "Page count must be a positive whole number."
      );

      return;
    }

    if (
      numericRating !== null &&
      (
        !Number.isFinite(
          numericRating
        ) ||
        numericRating < 0 ||
        numericRating > 5
      )
    ) {
      toast.error(
        "Rating must be between 0 and 5."
      );

      return;
    }

    const bookData:
      CreateBookInput = {
        title: trimmedTitle,
        author: trimmedAuthor,
        status: values.status
      };

    if (trimmedGenre) {
      bookData.genre =
        trimmedGenre;
    }

    if (numericPrice !== null) {
      bookData.price =
        numericPrice;
    }

    if (numericPageCount !== null) {
      bookData.pageCount =
        numericPageCount;
    }

    if (numericRating !== null) {
      bookData.rating =
        numericRating;
    }

    try {
      setIsSubmitting(true);

      await apiClient.post<BookResponse>(
        "/books",
        bookData
      );

      toast.success(
        "Book added successfully."
      );

      navigate(
        "/library/books",
        {
          replace: true
        }
      );
    } catch (error) {
      toast.error(
        getApiErrorMessage(
          error,
          "Could not add the book."
        )
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <BookForm
      mode="create"
      initialValues={
        initialBookValues
      }
      isSubmitting={
        isSubmitting
      }
      onSubmit={
        handleAddBook
      }
      onCancel={() => {
        navigate(
          "/library/books"
        );
      }}
    />
  );
}