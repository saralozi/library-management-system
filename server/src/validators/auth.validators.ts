import { z } from "zod";

export const registerSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, "Name must contain at least 2 characters.")
      .max(100),

    email: z
      .email("A valid email is required.")
      .trim()
      .toLowerCase(),

    password: z
      .string()
      .min(8, "Password must contain at least 8 characters.")
      .max(72)
      .regex(
        /[a-z]/,
        "Password must contain a lowercase letter."
      )
      .regex(
        /[A-Z]/,
        "Password must contain an uppercase letter."
      )
      .regex(
        /[0-9]/,
        "Password must contain a number."
      ),

    confirmPassword: z.string()
  })
  .refine(
    (data) => data.password === data.confirmPassword,
    {
      message: "Passwords do not match.",
      path: ["confirmPassword"]
    }
  );

export const loginSchema = z.object({
  email: z
    .email("A valid email is required.")
    .trim()
    .toLowerCase(),

  password: z
    .string()
    .min(1, "Password is required.")
});

export const changePasswordSchema = z
  .object({
    currentPassword: z
      .string()
      .min(
        1,
        "Current password is required."
      ),

    newPassword: z
      .string()
      .min(
        8,
        "New password must contain at least 8 characters."
      )
      .max(72)
      .regex(
        /[a-z]/,
        "New password must contain a lowercase letter."
      )
      .regex(
        /[A-Z]/,
        "New password must contain an uppercase letter."
      )
      .regex(
        /[0-9]/,
        "New password must contain a number."
      ),

    confirmNewPassword: z
      .string()
      .min(
        1,
        "Please confirm your new password."
      )
  })
  .refine(
    (data) =>
      data.newPassword ===
      data.confirmNewPassword,
    {
      message:
        "New passwords do not match.",
      path: ["confirmNewPassword"]
    }
  )
  .refine(
    (data) =>
      data.currentPassword !==
      data.newPassword,
    {
      message:
        "New password must be different from your current password.",
      path: ["newPassword"]
    }
  );