import {
  beforeEach,
  describe,
  expect,
  it,
  vi
} from "vitest";

const mocks = vi.hoisted(() => ({
  findUnique: vi.fn(),
  createUser: vi.fn(),
  hashPassword: vi.fn(),
  comparePassword: vi.fn(),
  createAccessToken: vi.fn()
}));

vi.mock(
  "../../config/prisma.js",
  () => ({
    prisma: {
      user: {
        findUnique: mocks.findUnique,
        create: mocks.createUser
      }
    }
  })
);

vi.mock(
  "../../utils/password.js",
  () => ({
    hashPassword:
      mocks.hashPassword,
    comparePassword:
      mocks.comparePassword
  })
);

vi.mock(
  "../../utils/jwt.js",
  () => ({
    createAccessToken:
      mocks.createAccessToken
  })
);

import {
  getCurrentUser,
  loginUser,
  registerUser
} from "../../services/auth.service.js";

const createdAt =
  new Date("2026-07-26");

beforeEach(() => {
  vi.resetAllMocks();
});

describe("registerUser", () => {
  it(
    "registers a new user and returns a token",
    async () => {
      const createdUser = {
        id: 1,
        name: "Sara",
        email:
          "sara@example.com",
        role: "USER",
        readingGoal: 12,
        createdAt
      };

      mocks.findUnique
        .mockResolvedValue(null);

      mocks.hashPassword
        .mockResolvedValue(
          "hashed-password"
        );

      mocks.createUser
        .mockResolvedValue(
          createdUser
        );

      mocks.createAccessToken
        .mockReturnValue(
          "fake-access-token"
        );

      const result =
        await registerUser({
          name: "Sara",
          email:
            "sara@example.com",
          password:
            "Password123"
        });

      expect(
        mocks.findUnique
      ).toHaveBeenCalledWith({
        where: {
          email:
            "sara@example.com"
        }
      });

      expect(
        mocks.hashPassword
      ).toHaveBeenCalledWith(
        "Password123"
      );

      expect(
        mocks.createUser
      ).toHaveBeenCalledWith({
        data: {
          name: "Sara",
          email:
            "sara@example.com",
          passwordHash:
            "hashed-password"
        },
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
          readingGoal: true,
          createdAt: true
        }
      });

      expect(
        mocks.createAccessToken
      ).toHaveBeenCalledWith({
        userId: 1,
        role: "USER"
      });

      expect(result).toEqual({
        user: createdUser,
        token:
          "fake-access-token"
      });
    }
  );

  it(
    "rejects registration when the email already exists",
    async () => {
      mocks.findUnique
        .mockResolvedValue({
          id: 1,
          email:
            "sara@example.com"
        });

      await expect(
        registerUser({
          name: "Sara",
          email:
            "sara@example.com",
          password:
            "Password123"
        })
      ).rejects.toThrow(
        "An account with this email already exists."
      );

      expect(
        mocks.hashPassword
      ).not.toHaveBeenCalled();

      expect(
        mocks.createUser
      ).not.toHaveBeenCalled();

      expect(
        mocks.createAccessToken
      ).not.toHaveBeenCalled();
    }
  );
});

describe("loginUser", () => {
  it(
    "logs in a user with correct credentials",
    async () => {
      const databaseUser = {
        id: 1,
        name: "Sara",
        email:
          "sara@example.com",
        passwordHash:
          "stored-hash",
        role: "USER",
        readingGoal: 12,
        createdAt
      };

      mocks.findUnique
        .mockResolvedValue(
          databaseUser
        );

      mocks.comparePassword
        .mockResolvedValue(true);

      mocks.createAccessToken
        .mockReturnValue(
          "fake-access-token"
        );

      const result =
        await loginUser({
          email:
            "sara@example.com",
          password:
            "Password123"
        });

      expect(
        mocks.findUnique
      ).toHaveBeenCalledWith({
        where: {
          email:
            "sara@example.com"
        }
      });

      expect(
        mocks.comparePassword
      ).toHaveBeenCalledWith(
        "Password123",
        "stored-hash"
      );

      expect(
        mocks.createAccessToken
      ).toHaveBeenCalledWith({
        userId: 1,
        role: "USER"
      });

      expect(result).toEqual({
        user: {
          id: 1,
          name: "Sara",
          email:
            "sara@example.com",
          role: "USER",
          readingGoal: 12,
          createdAt
        },
        token:
          "fake-access-token"
      });

      expect(
        result.user
      ).not.toHaveProperty(
        "passwordHash"
      );
    }
  );

  it(
    "rejects login when the email does not exist",
    async () => {
      mocks.findUnique
        .mockResolvedValue(null);

      await expect(
        loginUser({
          email:
            "missing@example.com",
          password:
            "Password123"
        })
      ).rejects.toThrow(
        "Email or password is incorrect."
      );

      expect(
        mocks.comparePassword
      ).not.toHaveBeenCalled();

      expect(
        mocks.createAccessToken
      ).not.toHaveBeenCalled();
    }
  );

  it(
    "rejects login when the password is incorrect",
    async () => {
      mocks.findUnique
        .mockResolvedValue({
          id: 1,
          name: "Sara",
          email:
            "sara@example.com",
          passwordHash:
            "stored-hash",
          role: "USER",
          readingGoal: 12,
          createdAt
        });

      mocks.comparePassword
        .mockResolvedValue(false);

      await expect(
        loginUser({
          email:
            "sara@example.com",
          password:
            "WrongPassword"
        })
      ).rejects.toThrow(
        "Email or password is incorrect."
      );

      expect(
        mocks.createAccessToken
      ).not.toHaveBeenCalled();
    }
  );
});

describe("getCurrentUser", () => {
  it(
    "returns the current user when the user exists",
    async () => {
      const currentUser = {
        id: 1,
        name: "Sara",
        email:
          "sara@example.com",
        role: "USER",
        readingGoal: 12,
        createdAt
      };

      mocks.findUnique
        .mockResolvedValue(
          currentUser
        );

      const result =
        await getCurrentUser(1);

      expect(
        mocks.findUnique
      ).toHaveBeenCalledWith({
        where: {
          id: 1
        },
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
          readingGoal: true,
          createdAt: true
        }
      });

      expect(result).toEqual(
        currentUser
      );
    }
  );

  it(
    "rejects when the current user does not exist",
    async () => {
      mocks.findUnique
        .mockResolvedValue(null);

      await expect(
        getCurrentUser(999)
      ).rejects.toThrow(
        "User not found."
      );
    }
  );
});