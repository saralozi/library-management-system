import {
  useEffect,
  useMemo,
  useState
} from "react";
import { toast } from "react-hot-toast";
import { apiClient } from "../api/apiClient";
import type {
  AdminUserDetails,
  AdminUserDetailsResponse,
  AdminUserListItem,
  AdminUsersResponse
} from "../types/admin";
import { getApiErrorMessage } from "../utils/getApiErrorMessage";
import { useAuth } from "../context/AuthContext";
import { AdminUserDetailsPage } from "../components/AdminUserDetailsPage";

export function AdminUsersPage() {
  const { user: currentUser } = useAuth();

  const [users, setUsers] =
    useState<AdminUserListItem[]>([]);

  const [
    selectedUser,
    setSelectedUser
  ] = useState<AdminUserDetails | null>(
    null
  );

  const [searchQuery, setSearchQuery] =
    useState("");

  const [isLoading, setIsLoading] =
    useState(true);

  const [
    isLoadingDetails,
    setIsLoadingDetails
  ] = useState(false);

  const [
    errorMessage,
    setErrorMessage
  ] = useState("");

  const [
    deletingUserId,
    setDeletingUserId
  ] = useState<number | null>(null);

  useEffect(() => {
    const loadUsers = async () => {
      try {
        setIsLoading(true);
        setErrorMessage("");

        const response =
          await apiClient.get<AdminUsersResponse>(
            "/admin/users"
          );

        setUsers(
          response.data.data.users
        );
      } catch (error) {
        setErrorMessage(
          getApiErrorMessage(
            error,
            "Could not load users."
          )
        );
      } finally {
        setIsLoading(false);
      }
    };

    void loadUsers();
  }, []);

  const filteredUsers = useMemo(() => {
    const normalizedQuery =
      searchQuery.trim().toLowerCase();

    if (!normalizedQuery) {
      return users;
    }

    return users.filter((user) => {
      return (
        user.name
          .toLowerCase()
          .includes(normalizedQuery) ||
        user.email
          .toLowerCase()
          .includes(normalizedQuery)
      );
    });
  }, [searchQuery, users]);

  const handleViewDetails = async (
    userId: number
  ) => {
    try {
      setIsLoadingDetails(true);

      const response =
        await apiClient.get<AdminUserDetailsResponse>(
          `/admin/users/${userId}`
        );

      setSelectedUser(
        response.data.data.user
      );
    } catch (error) {
      toast.error(
        getApiErrorMessage(
          error,
          "Could not load user details."
        )
      );
    } finally {
      setIsLoadingDetails(false);
    }
  };

  const handleDelete = async (
    user: AdminUserDetails
  ) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete ${user.name}? All books belonging to this user will also be deleted.`
    );

    if (!confirmed) {
      return;
    }

    try {
      setDeletingUserId(user.id);

      await apiClient.delete(
        `/admin/users/${user.id}`
      );

      setUsers((currentUsers) =>
        currentUsers.filter(
          (currentUser) =>
            currentUser.id !== user.id
        )
      );

      setSelectedUser(null);

      toast.success(
        "User deleted successfully."
      );
    } catch (error) {
      toast.error(
        getApiErrorMessage(
          error,
          "Could not delete the user."
        )
      );
    } finally {
      setDeletingUserId(null);
    }
  };

  if (isLoading) {
    return (
      <section className="admin-state">
        <div className="library-loader" />

        <h1>User Management</h1>

        <p>Loading users...</p>
      </section>
    );
  }

  if (errorMessage) {
    return (
      <section className="admin-state">
        <h1>User Management</h1>

        <p>{errorMessage}</p>
      </section>
    );
  }

  return (
    <section className="admin-page admin-users-page">
      <header className="admin-page-header">
        <div>
          <h1>User Management</h1>
        </div>
      </header>

      <div className="admin-user-toolbar">
        <label className="admin-user-search">
          <span aria-hidden="true">
            ⌕
          </span>

          <input
            type="search"
            value={searchQuery}
            placeholder="Search users by name or email..."
            onChange={(event) => {
              setSearchQuery(
                event.target.value
              );
            }}
          />
        </label>

        <span className="admin-user-result-count">
          {filteredUsers.length}{" "}
          {filteredUsers.length === 1
            ? "user"
            : "users"}
        </span>
      </div>

      {filteredUsers.length === 0 ? (
        <div className="admin-empty-state">
          <div>
            <h2>No users found</h2>

            <p>
              No users match your search.
            </p>
          </div>
        </div>
      ) : (
        <div className="admin-user-table">
          <div className="admin-user-table-header">
            <span>User</span>
            <span>Books</span>
            <span>Member since</span>
            <span>Actions</span>
          </div>

          <div className="admin-user-table-body">
            {filteredUsers.map((user) => {
              const userInitials = user.name
                .split(" ")
                .slice(0, 2)
                .map((namePart) =>
                  namePart.charAt(0)
                )
                .join("")
                .toUpperCase();

              const isCurrentAdmin =
                user.id === currentUser?.id;

              return (
                <article
                  key={user.id}
                  className="admin-user-row"
                >
                  <div className="admin-user-main">
                    <div
                      className={
                        isCurrentAdmin
                          ? "admin-user-avatar admin-avatar-current"
                          : "admin-user-avatar"
                      }
                    >
                      {userInitials}
                    </div>

                    <div className="admin-user-identity">
                      <strong>
                        {user.name}

                        {isCurrentAdmin && (
                          <span className="admin-current-badge">
                            You
                          </span>
                        )}
                      </strong>

                      <span>
                        {user.email}
                      </span>
                    </div>
                  </div>

                  <div className="admin-user-meta">


                    <div>
                      <strong>
                        {user._count.books}
                      </strong>

                      <span>
                        {user._count.books === 1
                          ? "Book"
                          : "Books"}
                      </span>
                    </div>
                  </div>

                  <div className="admin-user-meta">

                    <div>
                      <strong>
                        {new Date(
                          user.createdAt
                        ).toLocaleDateString(
                          undefined,
                          {
                            year: "numeric",
                            month: "short",
                            day: "numeric"
                          }
                        )}
                      </strong>

                      <span>Joined</span>
                    </div>
                  </div>

                  <button
                    type="button"
                    className="admin-view-details-button"
                    disabled={isLoadingDetails}
                    onClick={() => {
                      void handleViewDetails(
                        user.id
                      );
                    }}
                  >
                    {isLoadingDetails
                      ? "Loading..."
                      : "View details"}
                  </button>
                </article>
              );
            })}
          </div>
        </div>
      )}

      {selectedUser && (
        <AdminUserDetailsPage
          user={selectedUser}
          isCurrentAdmin={
            selectedUser.id ===
            currentUser?.id
          }
          isDeleting={
            deletingUserId ===
            selectedUser.id
          }
          onClose={() => {
            setSelectedUser(null);
          }}
          onDelete={handleDelete}
        />
      )}
    </section>
  );
}