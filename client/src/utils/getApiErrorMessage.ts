import axios from "axios";

type ApiErrorResponse = {
  error?: {
    message?: string;
  };
};

export function getApiErrorMessage(
  error: unknown, 
  fallbackMessage: string 
): string {
  if (axios.isAxiosError<ApiErrorResponse>(error)) {
    return (
      error.response?.data?.error?.message ??
      fallbackMessage
    );
  }

  return fallbackMessage;
}
