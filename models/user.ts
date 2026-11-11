// type User = {
// 	ID           uuid.UUID `
// 	Name         string    `
// 	Email        string    `
// 	Role         string
// 	Password     string
// 	TokenVersion int32
// 	CreatedAt    time.Time
// 	UpdatedAt    time.Time
// }
// type UserResponse = {
// 	ID       uuid.UUID `json:"id"`
// 	UserName string    `json:"user_name"`
// 	Email    string    `json:"email"`
// 	Role     string    `json:"role"`
// }
export type user_role = "user" | "agent" | "sys_admin";
export type User = {
  user_name: string;
  email: string;
  role: user_role;
  avatar_url: string;
};
export type LogInResponse = {
  message: string;
  user: User;
};
