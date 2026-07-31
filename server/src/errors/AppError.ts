export class AppError extends Error {
  public readonly statusCode: number;
  public readonly code: string;
  public readonly details?: unknown;

  constructor(
    message: string,
    statusCode = 500,
    code = "INTERNAL_SERVER_ERROR",
    details?: unknown
  ) {
    super(message);

    this.name = "AppError";
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;

    Error.captureStackTrace(this, this.constructor);
  }
}

// Normally, JavaScript errors only contain a message.

// This class lets us also include:

// HTTP status code
// error code
// extra details

// Example:

// throw new AppError(
//   "Book not found.",
//   404,
//   "BOOK_NOT_FOUND"
// );