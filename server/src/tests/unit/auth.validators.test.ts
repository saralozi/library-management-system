import { describe, expect, it } from "vitest"
import { loginSchema, registerSchema } from "../../validators/auth.validators"


describe(
    "registerSchema",
    () => {
        it(
            "accepts valid registration data",
            () => {
                const result =
                    registerSchema.safeParse({
                        name: "Sara Lozi",
                        email:
                            "sara@example.com",
                        password:
                            "Password123!",
                        confirmPassword: "Password123!"

                    });


                expect(
                    result.success
                ).toBe(true);
            }
        );

        it(
            "rejects an invalid email",
            () => {
                const result =
                    registerSchema.safeParse({
                        name: "Sara Lozi",
                        email:
                            "not-an-email",
                        password:
                            "Password123!"
                    });

                expect(
                    result.success
                ).toBe(false);
            }
        );

        it(
            "rejects an empty name",
            () => {
                const result =
                    registerSchema.safeParse({
                        name: "",
                        email:
                            "sara@example.com",
                        password:
                            "Password123!"
                    });

                expect(
                    result.success
                ).toBe(false);
            }
        );

        it(
            "rejects a name containing only spaces",
            () => {
                const result =
                    registerSchema.safeParse({
                        name: "   ",
                        email:
                            "sara@example.com",
                        password:
                            "Password123!"
                    });

                expect(
                    result.success
                ).toBe(false);
            }
        );

        it(
            "rejects a short password",
            () => {
                const result =
                    registerSchema.safeParse({
                        name: "Sara Lozi",
                        email:
                            "sara@example.com",
                        password:
                            "Pass1!"
                    });

                expect(
                    result.success
                ).toBe(false);
            }
        );

        it(
            "rejects a missing password",
            () => {
                const result =
                    registerSchema.safeParse({
                        name: "Sara Lozi",
                        email:
                            "sara@example.com"
                    });

                expect(
                    result.success
                ).toBe(false);
            }
        );
    }
);

describe(
    "loginSchema",
    () => {
        it(
            "accepts valid login data",
            () => {
                const result =
                    loginSchema.safeParse({
                        email:
                            "sara@example.com",
                        password:
                            "Password123!"
                    });

                expect(
                    result.success
                ).toBe(true);
            }
        );

        it(
            "rejects an invalid login email",
            () => {
                const result =
                    loginSchema.safeParse({
                        email:
                            "not-an-email",
                        password:
                            "Password123!"
                    });

                expect(
                    result.success
                ).toBe(false);
            }
        );

        it(
            "rejects a missing login password",
            () => {
                const result =
                    loginSchema.safeParse({
                        email:
                            "sara@example.com"
                    });

                expect(
                    result.success
                ).toBe(false);
            }
        );

        it(
            "rejects an empty login password",
            () => {
                const result =
                    loginSchema.safeParse({
                        email:
                            "sara@example.com",
                        password: ""
                    });

                expect(
                    result.success
                ).toBe(false);
            }
        );

        it(
            "rejects a login email containing only spaces",
            () => {
                const result =
                    loginSchema.safeParse({
                        email: "   ",
                        password:
                            "Password123!"
                    });

                expect(
                    result.success
                ).toBe(false);
            }
        );
    }
);