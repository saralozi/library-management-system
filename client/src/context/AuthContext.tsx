import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode
} from "react";

import { apiClient } from "../api/apiClient";

import type {
  AuthResponse,
  User
} from "../types/auth";

type LoginInput = {
  email: string;
  password: string;
};

type RegisterInput = {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
};

type AuthContextValue = {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;

  login: (
    input: LoginInput
  ) => Promise<User>;

  register: (
    input: RegisterInput
  ) => Promise<void>;

  logout: () => void;

  updateUser: (user: User) => void;
};

const AuthContext =
  createContext<AuthContextValue | undefined>(
    undefined
  );

type AuthProviderProps = {
  children: ReactNode;
};

export function AuthProvider({
  children
}: AuthProviderProps) {
  const [user, setUser] =
    useState<User | null>(null);

  const [isLoading, setIsLoading] =
    useState(true);

  const isAuthenticated =
    user !== null;

  const login = async (
    input: LoginInput
  ): Promise<User> => {
    const response =
      await apiClient.post<AuthResponse>(
        "/auth/login",
        input
      );

    const loggedInUser =
      response.data.data.user;

    localStorage.setItem(
      "accessToken",
      response.data.data.token
    );

    setUser(loggedInUser);

    return loggedInUser;
  };

  const register = async (
    input: RegisterInput
  ) => {
    const response =
      await apiClient.post<AuthResponse>(
        "/auth/register",
        input
      );

    localStorage.setItem(
      "accessToken",
      response.data.data.token
    );

    setUser(
      response.data.data.user
    );
  };

  const logout = () => {
    localStorage.removeItem(
      "accessToken"
    );

    setUser(null);
  };

  const updateUser = (
    updatedUser: User
  ) => {
    setUser(updatedUser);
  };

  useEffect(() => {
    const loadCurrentUser =
      async () => {
        const token =
          localStorage.getItem(
            "accessToken"
          );

        if (!token) {
          setIsLoading(false);
          return;
        }

        try {
          const response =
            await apiClient.get<{
              success: true;
              data: {
                user: User;
              };
            }>("/auth/me");

          setUser(
            response.data.data.user
          );
        } catch {
          localStorage.removeItem(
            "accessToken"
          );

          setUser(null);
        } finally {
          setIsLoading(false);
        }
      };

    void loadCurrentUser();
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        isAuthenticated,
        login,
        register,
        logout,
        updateUser
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context =
    useContext(AuthContext);

  if (!context) {
    throw new Error(
      "useAuth must be used inside AuthProvider."
    );
  }

  return context;
}