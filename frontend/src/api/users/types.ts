/**
 * User API types
 *
 * These types match the backend DTOs and Prisma models.
 */

export type User = {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  createdAt: string;
  updatedAt: string;
};

export type CreateUserParams = {
  email: string;
  firstName: string;
  lastName: string;
};

export type UpdateUserParams = Partial<CreateUserParams>;

export type GetUserParams = {
  id: string;
};

export type DeleteUserParams = {
  id: string;
};

// NOTIFICATION_REVIEW [Medium|Bug]: These response types don't match the backend. The backend
// returns `{ users: UserDTO[] }` for GET /api/users and `{ user: UserDTO }` for GET /api/users/:id,
// but these types expect unwrapped arrays/objects. API calls will fail to extract data correctly.
// Either update these to `{ users: User[] }` / `{ user: User }` or change the backend response shape.
export type GetUsersResponse = User[];

export type GetUserResponse = User;

export type CreateUserResponse = User;

export type UpdateUserResponse = User;

export type DeleteUserResponse = {
  success: boolean;
};
