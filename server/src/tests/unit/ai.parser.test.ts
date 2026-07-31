import { describe, expect, it } from "vitest";
import { parseAIQuery } from "../../utils/ai.parser.js";

describe(
    "parseAIQuery",
    () => {
        it(
            "detects a request to list completed books",
            () => {
                const result =
                    parseAIQuery(
                        "Show my completed books"
                    );

                expect(
                    result.intent
                ).toBe(
                    "LIST_BOOKS"
                );

                expect(
                    result.parameters.status
                ).toBe(
                    "COMPLETED"
                );
            }
        );

        it(
            "detects a request to count users",
            () => {
                const result =
                    parseAIQuery(
                        "How many users are registered?"
                    );

                expect(
                    result.intent
                ).toBe(
                    "COUNT_USERS"
                );
            }
        );

        it(
            "detects a request to list users",
            () => {
                const result =
                    parseAIQuery(
                        "Show all registered users"
                    );

                expect(
                    result.intent
                ).toBe(
                    "LIST_USERS"
                );
            }
        );

        it(
            "detects a request for the most popular book",
            () => {
                const result =
                    parseAIQuery(
                        "Which is the most popular book?"
                    );

                expect(
                    result.intent
                ).toBe(
                    "POPULAR_BOOKS"
                );
            }
        );

        it(
            "detects a comparison between two user libraries",
            () => {
                const result =
                    parseAIQuery(
                        "Show the books that Anna has in common with John"
                    );

                expect(
                    result.intent
                ).toBe(
                    "COMPARE_USER_LIBRARIES"
                );

                expect(
                    result.parameters.firstOwnerName
                ).toBe(
                    "anna"
                );

                expect(
                    result.parameters.secondOwnerName
                ).toBe(
                    "john"
                );
            }
        );

        it(
            "detects a comparison with other users",
            () => {
                const result =
                    parseAIQuery(
                        "Find what books Anna has in common with another user"
                    );

                expect(
                    result.intent
                ).toBe(
                    "COMPARE_USER_LIBRARIES"
                );

                expect(
                    result.parameters.firstOwnerName
                ).toBe(
                    "anna"
                );

                expect(
                    result.parameters.secondOwnerName
                ).toBeUndefined();
            }
        );

        it(
            "returns UNKNOWN for an unsupported question",
            () => {
                const result =
                    parseAIQuery(
                        "What is the weather today?"
                    );

                expect(
                    result.intent
                ).toBe(
                    "UNKNOWN"
                );

                expect(
                    result.parameters
                ).toEqual({});
            }
        );

        it("detects owner statistics", () => {
            const result =
                parseAIQuery(
                    "Who owns the most books?"
                );

            expect(result.intent).toBe(
                "OWNER_STATISTICS"
            );
        });

        it(
            "detects a request for a library summary",
            () => {
                const result =
                    parseAIQuery(
                        "Give me a summary of my library"
                    );

                expect(
                    result.intent
                ).toBe(
                    "BOOK_SUMMARY"
                );
            }
        );

        it(
            "detects a request for genre statistics",
            () => {
                const result =
                    parseAIQuery(
                        "What is my most common genre?"
                    );

                expect(
                    result.intent
                ).toBe(
                    "GENRE_STATISTICS"
                );
            }
        );

        it(
            "detects a genre filter",
            () => {
                const result =
                    parseAIQuery(
                        "Show fantasy books"
                    );

                expect(
                    result.intent
                ).toBe(
                    "LIST_BOOKS"
                );

                expect(
                    result.parameters.genre
                ).toBe(
                    "fantasy"
                );
            }
        );

        it(
            "detects an author filter",
            () => {
                const result =
                    parseAIQuery(
                        "Show books written by George Orwell"
                    );

                expect(
                    result.parameters.author
                ).toBe(
                    "george orwell"
                );
            }
        );
        it(
            "detects sorting and a word-based limit",
            () => {
                const result =
                    parseAIQuery(
                        "Show the five most expensive books"
                    );

                expect(
                    result.parameters.sortBy
                ).toBe(
                    "price"
                );

                expect(
                    result.parameters.sortOrder
                ).toBe(
                    "desc"
                );

                expect(
                    result.parameters.limit
                ).toBe(
                    5
                );
            }
        );

        it(
            "detects a maximum price filter",
            () => {
                const result =
                    parseAIQuery(
                        "Show books under 20 euros"
                    );

                expect(
                    result.parameters.maximumPrice
                ).toBe(
                    20
                );
            }
        );

        it(
            "detects a minimum rating filter",
            () => {
                const result =
                    parseAIQuery(
                        "Show books rated above 4"
                    );

                expect(
                    result.parameters.minimumRating
                ).toBe(
                    4
                );
            }
        );

        it(
            "detects a maximum page-count filter",
            () => {
                const result =
                    parseAIQuery(
                        "Show books under 300 pages"
                    );

                expect(
                    result.parameters.maximumPageCount
                ).toBe(
                    300
                );
            }
        );

        it(
            "limits requested results to 50",
            () => {
                const result =
                    parseAIQuery(
                        "Show top 100 books"
                    );

                expect(
                    result.parameters.limit
                ).toBe(
                    50
                );
            }
        );
    }
);