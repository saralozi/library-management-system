import {
  useMemo,
  useState
} from "react";
import { toast } from "react-hot-toast";

import { apiClient } from "../api/apiClient";
import { useAuth } from "../context/AuthContext";
import type {
  AIQueryResponse,
  AIQueryResult
} from "../types/ai";
import { getApiErrorMessage } from "../utils/getApiErrorMessage";

import "../css/ai-chat-widget.css";
import {
  ChevronDown,
  Send,
  BotMessageSquare
} from "lucide-react";

type ChatMessage = {
  id: number;
  question: string;
  result: AIQueryResult | null;
  isLoading: boolean;
};

export function AIChatWidget() {
  const { user } = useAuth();

  const [isOpen, setIsOpen] =
    useState(false);

  const [question, setQuestion] =
    useState("");

  const [messages, setMessages] =
    useState<ChatMessage[]>([]);

  const [isSubmitting, setIsSubmitting] =
    useState(false);

  const isAdmin =
    user?.role === "ADMIN";

  const exampleQuestions = useMemo(
    () =>
      isAdmin
        ? [
          "How many users are registered?",
          "Who owns the most books?",
          "Which user completed the most books?",
          "What is the most popular genre?"
        ]
        : [
          "How many books do I have?",
          "What am I currently reading?",
          "What is my most common genre?",
          "Give me a summary of my library"
        ],
    [isAdmin]
  );

  const handleSubmit = async (
    submittedQuestion?: string
  ) => {
    const trimmedQuestion =
      (
        submittedQuestion ??
        question
      ).trim();

    if (!trimmedQuestion) {
      toast.error(
        "Please enter a question."
      );

      return;
    }

    if (isSubmitting) {
      return;
    }

    const messageId =
      Date.now();

    setMessages(
      (currentMessages) => [
        ...currentMessages,
        {
          id: messageId,
          question:
            trimmedQuestion,
          result: null,
          isLoading: true
        }
      ]
    );

    setQuestion("");

    try {
      setIsSubmitting(true);

      const response =
        await apiClient.post<AIQueryResponse>(
          "/ai/query",
          {
            question:
              trimmedQuestion
          }
        );

      setMessages(
        (currentMessages) =>
          currentMessages.map(
            (message) =>
              message.id ===
                messageId
                ? {
                  ...message,
                  result:
                    response.data
                      .data.result,
                  isLoading: false
                }
                : message
          )
      );
    } catch (error) {
      setMessages(
        (currentMessages) =>
          currentMessages.filter(
            (message) =>
              message.id !==
              messageId
          )
      );

      toast.error(
        getApiErrorMessage(
          error,
          "Could not process your question."
        )
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <aside
      className={`ai-chat-widget ${isOpen
        ? "ai-chat-widget-open"
        : ""
        }`}
      aria-label="Folio AI Assistant"
    >
      {isOpen ? (
        <button
          type="button"
          className="ai-chat-widget-header"
          onClick={() => {
            setIsOpen(false);
          }}
          aria-expanded="true"
        >
          <span className="ai-chat-widget-title">
            <span
              className="ai-chat-widget-icon"
              aria-hidden="true"
            >
              <BotMessageSquare />
            </span>

            <span>
              <strong>
                Folio AI Assistant
              </strong>
            </span>
          </span>

          <span
            className="ai-chat-widget-toggle"
            aria-hidden="true"
          >
            <span>
              <ChevronDown />
            </span>
          </span>
        </button>
      ) : (
        <button
          type="button"
          className="ai-chat-widget-launcher"
          onClick={() => {
            setIsOpen(true);
          }}
          aria-label="Open Folio AI Assistant"
          title="Ask Folio AI"
        >
          <BotMessageSquare aria-hidden="true" />
        </button>
      )}
      {isOpen && (
        <div className="ai-chat-widget-panel">
          <div className="ai-chat-widget-intro">
            <strong>
              Hello,{" "}
              {user?.name?.split(" ")[0] ??
                "Reader"}
            </strong>

          </div>

          <div className="ai-chat-widget-messages">
            {messages.length === 0 ? (
              <div className="ai-chat-widget-empty">
                <span
                  className="ai-chat-widget-empty-icon"
                  aria-hidden="true"
                >
                  <BotMessageSquare />
                </span>

                <h3>
                  What would you like to know?
                </h3>

                <div className="ai-chat-widget-examples">
                  {exampleQuestions.map(
                    (example) => (
                      <button
                        key={example}
                        type="button"
                        onClick={() => {
                          void handleSubmit(
                            example
                          );
                        }}
                      >
                        {example}
                      </button>
                    )
                  )}
                </div>
              </div>
            ) : (
              messages.map(
                (message) => (
                  <article
                    key={message.id}
                    className="ai-chat-widget-message-group"
                  >
                    <div className="ai-chat-widget-user-row">
                      <div className="ai-chat-widget-user-message">
                        {message.question}
                      </div>
                    </div>

                    <div className="ai-chat-widget-assistant-row">
                      <div className="ai-chat-widget-avatar">
                        ✦
                      </div>

                      <div className="ai-chat-widget-assistant-message">
                        {message.isLoading ? (
                          <div className="ai-chat-widget-loading">
                            <span />
                            <span />
                            <span />
                          </div>
                        ) : (
                          <WidgetResult
                            result={
                              message.result
                            }
                            isAdmin={
                              isAdmin
                            }
                          />
                        )}
                      </div>
                    </div>
                  </article>
                )
              )
            )}
          </div>

          <form
            className="ai-chat-widget-form"
            onSubmit={(event) => {
              event.preventDefault();
              void handleSubmit();
            }}
          >
            <label
              htmlFor="ai-chat-widget-question"
              className="ai-chat-widget-sr-only"
            >
              Ask Folio a question
            </label>

            <textarea
              id="ai-chat-widget-question"
              rows={1}
              maxLength={500}
              value={question}
              placeholder={
                isAdmin
                  ? "Ask about the Folio system..."
                  : "Ask about your library..."
              }
              onChange={(event) => {
                setQuestion(
                  event.target.value
                );
              }}
              onKeyDown={(event) => {
                if (
                  event.key ===
                  "Enter" &&
                  !event.shiftKey
                ) {
                  event.preventDefault();
                  void handleSubmit();
                }
              }}
            />

            <button
              type="submit"
              disabled={
                isSubmitting ||
                !question.trim()
              }
              aria-label="Send question"
            >
              {isSubmitting ? (
                "•••"
              ) : (
                <Send aria-hidden="true" />
              )}
            </button>
          </form>
        </div>
      )}
    </aside>
  );
}

function WidgetResult({
  result,
  isAdmin
}: {
  result: AIQueryResult | null;
  isAdmin: boolean;
}) {
  if (!result) {
    return null;
  }

  return (
    <>
      <p className="ai-chat-widget-answer">
        {result.answer}
      </p>

      {result.count !==
        undefined && (
          <div className="ai-chat-widget-count">
            <strong>
              {result.count}
            </strong>

            <span>
              {result.intent ===
                "COUNT_USERS"
                ? result.count === 1
                  ? "registered user"
                  : "registered users"
                : result.count === 1
                  ? "matching book"
                  : "matching books"}
            </span>
          </div>
        )}

      {result.books &&
        result.books.length > 0 && (
          <div className="ai-chat-widget-list">
            {result.books
              .slice(0, 5)
              .map((book) => (
                <div
                  key={book.id}
                  className="ai-chat-widget-list-item"
                >
                  <div>
                    <strong>
                      {book.title}
                    </strong>

                    <span>
                      {book.author}
                    </span>
                  </div>

                  <small>
                    {formatStatus(
                      book.status
                    )}
                  </small>
                </div>
              ))}
          </div>
        )}

      {isAdmin &&
        result.users &&
        result.users.length >
        0 && (
          <div className="ai-chat-widget-list">
            {result.users
              .slice(0, 5)
              .map(
                (libraryUser) => (
                  <div
                    key={
                      libraryUser.id
                    }
                    className="ai-chat-widget-list-item"
                  >
                    <div>
                      <strong>
                        {
                          libraryUser.name
                        }
                      </strong>

                      <span>
                        {
                          libraryUser.email
                        }
                      </span>
                    </div>

                    <small>
                      {
                        libraryUser.bookCount
                      }{" "}
                      books
                    </small>
                  </div>
                )
              )}
          </div>
        )}
    </>
  );
}

function formatStatus(
  status:
    | "WANT_TO_READ"
    | "READING"
    | "COMPLETED"
) {
  switch (status) {
    case "WANT_TO_READ":
      return "Want to read";

    case "READING":
      return "Reading";

    case "COMPLETED":
      return "Completed";
  }
}