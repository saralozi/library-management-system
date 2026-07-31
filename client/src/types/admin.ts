import type {UserRole} from "./auth";
import type {Book} from "./book";

export type AdminDashboardStats = {
  users: {
    total: number;
  };

  books: {
    total: number;
    completed: number;
    reading: number;
    wantToRead: number;
  };
};

export type AdminDashboardResponse = {
  success: true;
  data: {
    statistics: AdminDashboardStats;
  };
};

export type AdminUserListItem = {
  id: number;
  name: string;
  email: string;
  role: UserRole;
  createdAt: string;
  updatedAt: string;
  _count: {
    books: number;
  };
};

export type AdminUsersResponse = {
  success: true;
  data: {
    users: AdminUserListItem[];
  };
};

export type AdminUserDetails = {
  id: number;
  name: string;
  email: string;
  role: UserRole;
  createdAt: string;
  updatedAt: string;

  books: Book[];
};

export type AdminUserDetailsResponse = {
  success: true;
  data: {
    user: AdminUserDetails;
  };
};