import {
  useEffect,
  useState
} from "react";

import {
  Link,
  useNavigate,
  useParams
} from "react-router-dom";

import {
  toast
} from "react-hot-toast";

import {
  apiClient
} from "../api/apiClient";

import type {
  BookResponse,
  ReadingStatus
} from "../types/book";

import {
  BookForm,
  type BookFormValues
} from "./BookForm";

import {
  getApiErrorMessage
} from "../utils/getApiErrorMessage";

type UpdateBookInput = {
  title: string;
  author: string;
  genre: string | null;
  status: ReadingStatus;
  price: number | null;
  pageCount: number | null;
  rating: number | null;
};

export function EditBookPage() {
  const {
    id
  } = useParams();

  const navigate =
    useNavigate();

  const [
    initialValues,
    setInitialValues
  ] = useState<BookFormValues | null>(
    null
  );

  const [
    isLoading,
    setIsLoading
  ] = useState(true);

  const [
    isSubmitting,
    setIsSubmitting
  ] = useState(false);

  const [
    errorMessage,
    setErrorMessage
  ] = useState("");

  useEffect(() => {
    if (!id) {
      setErrorMessage(
        "Invalid book ID."
      );

      setIsLoading(false);

      return;
    }

    const loadBook =
      async () => {
        try {
          setIsLoading(true);
          setErrorMessage("");

          const response =
            await apiClient.get<BookResponse>(
              `/books/${id}`
            );

          const loadedBook =
            response.data.data.book;

          setInitialValues({
            title:
              loadedBook.title,

            author:
              loadedBook.author,

            genre:
              loadedBook.genre ?? "",

            status:
              loadedBook.status,

            price:
              loadedBook.price !== null &&
              loadedBook.price !== undefined
                ? String(
                    loadedBook.price
                  )
                : "",

            pageCount:
              loadedBook.pageCount !== null &&
              loadedBook.pageCount !== undefined
                ? String(
                    loadedBook.pageCount
                  )
                : "",

            rating:
              loadedBook.rating !== null &&
              loadedBook.rating !== undefined
                ? String(
                    loadedBook.rating
                  )
                : ""
          });
        } catch (error) {
          setErrorMessage(
            getApiErrorMessage(
              error,
              "Could not load the book."
            )
          );
        } finally {
          setIsLoading(false);
        }
      };

    void loadBook();
  }, [id]);

  const handleUpdateBook = async (
    values: BookFormValues
  ) => {
    if (!id || isSubmitting) {
      return;
    }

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
        : Number(
            values.pageCount
          );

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

    const updatedBook:
      UpdateBookInput = {
        title:
          trimmedTitle,

        author:
          trimmedAuthor,

        genre:
          trimmedGenre || null,

        status:
          values.status,

        price:
          numericPrice,

        pageCount:
          numericPageCount,

        rating:
          numericRating
      };

    try {
      setIsSubmitting(true);

      await apiClient.patch<BookResponse>(
        `/books/${id}`,
        updatedBook
      );

      toast.success(
        "Book updated successfully."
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
          "Could not update the book."
        )
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <section className="library-state">
        <div className="library-loader" />

        <h1>
          Edit Book
        </h1>

        <p>
          Loading book information...
        </p>
      </section>
    );
  }

  if (
    errorMessage ||
    !initialValues
  ) {
    return (
      <section className="library-state">
        <h1>
          Could not load the book
        </h1>

        <p>
          {errorMessage ||
            "Book not found."}
        </p>

        <Link to="/library/books">
          Back to My Books
        </Link>
      </section>
    );
  }

  return (
    <BookForm
      mode="edit"
      initialValues={
        initialValues
      }
      isSubmitting={
        isSubmitting
      }
      onSubmit={
        handleUpdateBook
      }
      onCancel={() => {
        navigate(
          "/library/books"
        );
      }}
    />
  );
}