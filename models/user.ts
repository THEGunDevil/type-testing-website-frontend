
export type user_role = "user" | "agent" | "sys_admin";
export type User = {
  user_name: string;
  email: string;
  role: user_role;
  avatar_url: string | null;
};
export type LogInResponse = {
  message: string;
  user: User;
};
type RecentTest = {
  wpm: number;
  accuracy: number;
  duration_seconds: number;
  created_at: string; // Go-র time.Time JSON-এ string হয়ে আসে
};
export type Profile = {
  user_name: string;
  email: string;
  role: "user" | "agent" | "sys_admin" | string;
  avatar_url?: string | null;
  test_completed: number;
  best_wpm: number;
  average_accuracy: number;
  recent_tests?: RecentTest[]; // নতুন
};