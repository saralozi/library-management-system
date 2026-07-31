import {
  describe,
  expect,
  it
} from "vitest";

import { createAccessToken, verifyAccessToken } from "../../utils/jwt.js";
describe(
  "JWT utilities",
  () => {
    it(
      "creates an access token",
      () => {
        const token =
          createAccessToken({
            userId: 1,
            role: "USER"
          });

        expect(
          typeof token
        ).toBe("string");

        expect(
          token.length
        ).toBeGreaterThan(0);
      }
    );

    it(
      "verifies a valid token and returns its payload",
      () => {
        const token =
          createAccessToken({
            userId: 10,
            role: "ADMIN"
          });

        const payload =
          verifyAccessToken(
            token
          );

        expect(
          payload.userId
        ).toBe(10);

        expect(
          payload.role
        ).toBe("ADMIN");
      }
    );

    it(
      "rejects an invalid token",
      () => {
        expect(() =>
          verifyAccessToken(
            "this-is-not-a-valid-token"
          )
        ).toThrow();
      }
    );

    it(
      "rejects a modified token",
      () => {
        const token =
          createAccessToken({
            userId: 1,
            role: "USER"
          });

        const modifiedToken =
          `${token}changed`;

        expect(() =>
          verifyAccessToken(
            modifiedToken
          )
        ).toThrow();
      }
    );
  }
);