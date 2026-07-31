export type UserRole = "USER" | "ADMIN";

export type User = {
  id: number;
  name: string;
  email: string;
  role: UserRole;
  readingGoal: number;
  createdAt: string;
};

export type AuthResponse = {
  success: true;

  data: {
    user: User;
    token: string;
  };
};

export type CurrentUserResponse = {
  success: true;

  data: {
    user: User;
  };
};