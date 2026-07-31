import { prisma } from "../config/prisma.js";
import { AppError } from "../errors/AppError.js";
import { createAccessToken } from "../utils/jwt.js";
import {
  comparePassword,
  hashPassword
} from "../utils/password.js";

type RegisterInput = {
  name: string;
  email: string;
  password: string;
};

type LoginInput = {
  email: string;
  password: string;
};

type ChangePasswordInput = {
  currentPassword: string;
  newPassword: string;
};

const publicUserSelect = {
  id: true,
  name: true,
  email: true,
  role: true,
  readingGoal: true,

  createdAt: true
} as const;

export const registerUser = async ({
  name,
  email,
  password
}: RegisterInput) => {
  const existingUser = await prisma.user.findUnique({
    where: {
      email
    }
  });

  if (existingUser) {
    throw new AppError(
      "An account with this email already exists.",
      409,
      "EMAIL_ALREADY_EXISTS"
    );
  }

  const passwordHash = await hashPassword(password);

  const user = await prisma.user.create({
    data: {
      name,
      email,
      passwordHash
    },
    select: publicUserSelect
  });

  const token = createAccessToken({
    userId: user.id,
    role: user.role
  });

  return {
    user,
    token
  };
};

export const loginUser = async ({
  email,
  password
}: LoginInput) => {
  const user = await prisma.user.findUnique({
    where: {
      email
    }
  });

  if (!user) {
    throw new AppError(
      "Email or password is incorrect.",
      401,
      "INVALID_CREDENTIALS"
    );
  }

  const passwordIsCorrect =
    await comparePassword(
      password,
      user.passwordHash
    );

  if (!passwordIsCorrect) {
    throw new AppError(
      "Email or password is incorrect.",
      401,
      "INVALID_CREDENTIALS"
    );
  }

  const token = createAccessToken({
    userId: user.id,
    role: user.role
  });

  const {
    passwordHash: _passwordHash,
    updatedAt: _updatedAt,
    ...safeUser
  } = user;

  return {
    user: safeUser,
    token
  };
};
export const getCurrentUser = async (
  userId: number
) => {
  const user = await prisma.user.findUnique({
    where: {
      id: userId
    },
    select: publicUserSelect
  });

  if (!user) {
    throw new AppError(
      "User not found.",
      404,
      "USER_NOT_FOUND"
    );
  }

  return user;
};

export const updateReadingGoal = async (
  userId: number,
  readingGoal: number
) => {
  const user = await prisma.user.findUnique({
    where: {
      id: userId
    }
  });

  if (!user) {
    throw new AppError(
      "User not found.",
      404,
      "USER_NOT_FOUND"
    );
  }

  return prisma.user.update({
    where: {
      id: userId
    },
    data: {
      readingGoal
    },
    select: publicUserSelect
  });
};

export const changePassword = async (
  userId: number,
  {
    currentPassword,
    newPassword
  }: ChangePasswordInput
) => {
  const user = await prisma.user.findUnique({
    where: {
      id: userId
    }
  });

  if (!user) {
    throw new AppError(
      "User not found.",
      404,
      "USER_NOT_FOUND"
    );
  }

  const currentPasswordIsCorrect =
    await comparePassword(
      currentPassword,
      user.passwordHash
    );

  if (!currentPasswordIsCorrect) {
    throw new AppError(
      "Current password is incorrect.",
      401,
      "INVALID_CURRENT_PASSWORD"
    );
  }

  const newPasswordIsSame =
    await comparePassword(
      newPassword,
      user.passwordHash
    );

  if (newPasswordIsSame) {
    throw new AppError(
      "New password must be different from your current password.",
      400,
      "PASSWORD_UNCHANGED"
    );
  }

  const newPasswordHash =
    await hashPassword(newPassword);

  await prisma.user.update({
    where: {
      id: userId
    },
    data: {
      passwordHash: newPasswordHash
    }
  });

  return {
    message:
      "Password changed successfully."
  };
};