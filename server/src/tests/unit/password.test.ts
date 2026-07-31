import {describe,expect,it} from "vitest";
import { comparePassword, hashPassword } from "../../utils/password.js";

describe(
  "password utilities",
  () => {
    it(
      "creates a hash different from the original password",
      async () => {
        const password =
          "Password123!";

        const passwordHash =
          await hashPassword(
            password
          );

        expect(
          passwordHash
        ).not.toBe(
          password
        );

        expect(
          passwordHash.length
        ).toBeGreaterThan(
          0
        );
      }
    );

    it(
      "returns true for the correct password",
      async () => {
        const password =
          "Password123!";

        const passwordHash =
          await hashPassword(
            password
          );

        const result =
          await comparePassword(
            password,
            passwordHash
          );

        expect(
          result
        ).toBe(
          true
        );
      }
    );

    it(
      "returns false for an incorrect password",
      async () => {
        const passwordHash =
          await hashPassword(
            "Password123!"
          );

        const result =
          await comparePassword(
            "WrongPassword123!",
            passwordHash
          );

        expect(
          result
        ).toBe(
          false
        );
      }
    );
  }
);