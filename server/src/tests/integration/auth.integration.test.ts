import {afterAll,beforeEach,describe,expect,it} from "vitest";
import { prisma } from "../../config/prisma.js";
import {loginUser,registerUser
} from "../../services/auth.service.js";
import { comparePassword } from "../../utils/password.js";
import { verifyAccessToken } from "../../utils/jwt.js";
import {cleanTestDatabase,disconnectTestDatabase
} from "./test-db.js";

describe(
  "Authentication integration",
  () => {
    beforeEach(async () => {
      await cleanTestDatabase();
    });

    afterAll(async () => {
      await cleanTestDatabase();
      await disconnectTestDatabase();
    });

    it(
      "registers a user in the database with a hashed password and valid JWT",
      async () => {
        const plainPassword =
          "Password123!";

        const result =
          await registerUser({
            name: "Sara",
            email:
              "sara.integration@example.com",
            password:
              plainPassword
          });

        expect(result.user).toEqual(
          expect.objectContaining({
            name: "Sara",
            email:
              "sara.integration@example.com",
            role: "USER"
          })
        );

        expect(
          typeof result.token
        ).toBe("string");

        expect(
          result.token.length
        ).toBeGreaterThan(0);

        const databaseUser =
          await prisma.user.findUnique({
            where: {
              email:
                "sara.integration@example.com"
            }
          });

        expect(databaseUser).not.toBeNull();

        expect(
          databaseUser?.name
        ).toBe("Sara");

        expect(
          databaseUser?.passwordHash
        ).not.toBe(plainPassword);

        const passwordMatches =
          await comparePassword(
            plainPassword,
            databaseUser!.passwordHash
          );

        expect(
          passwordMatches
        ).toBe(true);

        const tokenPayload =
          verifyAccessToken(
            result.token
          );

        expect(
          tokenPayload.userId
        ).toBe(databaseUser?.id);

        expect(
          tokenPayload.role
        ).toBe("USER");
      }
    );

    it(
      "rejects registration when the email already exists",
      async () => {
        await registerUser({
          name: "Sara",
          email:
            "duplicate.integration@example.com",
          password:
            "Password123!"
        });

        await expect(
          registerUser({
            name: "Another Sara",
            email:
              "duplicate.integration@example.com",
            password:
              "AnotherPassword123!"
          })
        ).rejects.toThrow(
          "An account with this email already exists."
        );

        const usersWithEmail =
          await prisma.user.count({
            where: {
              email:
                "duplicate.integration@example.com"
            }
          });

        expect(
          usersWithEmail
        ).toBe(1);
      }
    );

    it(
      "logs in with the correct email and password",
      async () => {
        const registration =
          await registerUser({
            name: "Sara",
            email:
              "login.integration@example.com",
            password:
              "Password123!"
          });

        const result =
          await loginUser({
            email:
              "login.integration@example.com",
            password:
              "Password123!"
          });

        expect(result.user).toEqual(
          expect.objectContaining({
            id:
              registration.user.id,
            name: "Sara",
            email:
              "login.integration@example.com",
            role: "USER"
          })
        );

        expect(
          result.user
        ).not.toHaveProperty(
          "passwordHash"
        );

        expect(
          typeof result.token
        ).toBe("string");

        const tokenPayload =
          verifyAccessToken(
            result.token
          );

        expect(
          tokenPayload.userId
        ).toBe(
          registration.user.id
        );
      }
    );

    it(
      "rejects login when the password is incorrect",
      async () => {
        await registerUser({
          name: "Sara",
          email:
            "wrong-password.integration@example.com",
          password:
            "Password123!"
        });

        await expect(
          loginUser({
            email:
              "wrong-password.integration@example.com",
            password:
              "WrongPassword123!"
          })
        ).rejects.toThrow(
          "Email or password is incorrect."
        );
      }
    );

    it(
      "rejects login when the email does not exist",
      async () => {
        await expect(
          loginUser({
            email:
              "missing.integration@example.com",
            password:
              "Password123!"
          })
        ).rejects.toThrow(
          "Email or password is incorrect."
        );
      }
    );
  }
);