import { z } from "zod";

export const userIdParamSchema = z.object({
  id: z.coerce
    .number()
    .int("User ID must be a whole number.")
    .positive("User ID must be greater than zero.")
});