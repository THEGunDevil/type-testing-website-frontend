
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
