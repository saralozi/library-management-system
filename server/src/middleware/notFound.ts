import type { RequestHandler } from "express";
import { AppError } from "../errors/AppError.js";

export const notFound: RequestHandler = (
  req,
  _res,
  next
) => {
  next(
    new AppError(
      `Route ${req.method} ${req.originalUrl} was not found.`,
      404,
      "ROUTE_NOT_FOUND"
    )
  );
};




// If someone opens an API route that does not exist, for example:

// http://localhost:5000/api/unknown

// the backend returns a clean 404 response.