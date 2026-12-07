"use client";

import { useEffect, useState } from "react";
import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Ban, Download, LogOut, Search, ShieldCheck, Trash2, UserCheck, Users, UserRound, X,
} from "lucide-react";
import { API_URL } from "@/lib/config";
import { useAuthStore } from "@/store/authStore";

type AdminUser = {
  id: string;
  user_name: string;
  email: string;
  avatar_url?: string | null;
  role: string;
  is_banned: boolean;
  ban_reason?: string | null;
  tests_completed: number;
  created_at: string;
};

type UsersResponse = {
  users: AdminUser[];
  total: number;
  page: number;
  page_size: number;
  counts: { total: number; banned: number; staff: number };
};

const ROLES = ["user", "agent", "sys_admin"];

/* ---------------- API helper (renews the token once on 401) ---------------- */

async function api<T>(path: string, init?: RequestInit): Promise<T> {
  const run = () =>
    fetch(`${API_URL}${path}`, {
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      ...init,
    });

  let res = await run();
  if (res.status === 401) {
    const refresh = await fetch(`${API_URL}/auth/refresh`, {
      method: "POST",
      credentials: "include",
    });
    if (refresh.ok) res = await run();
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || "Request failed");
  return data as T;
}

/* ---------------- CSV export (current page) ---------------- */

function exportCsv(rows: AdminUser[]) {
  // Prefix risky leading characters so Excel doesn't run them as formulas
  const esc = (v: string | number) => {
    const s = String(v);
    return `"${(/^[=+\-@]/.test(s) ? "'" + s : s).replace(/"/g, '""')}"`;
  };
  const head = "user_name,email,role,status,tests_completed,created_at";
  const lines = rows.map((u) =>
    [u.user_name, u.email, u.role, u.is_banned ? "banned" : "active", u.tests_completed, u.created_at]
      .map(esc)
      .join(","),
  );
  const url = URL.createObjectURL(new Blob([[head, ...lines].join("\n")], { type: "text/csv" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = "users.csv";
  a.click();
  URL.revokeObjectURL(url);
}

/* ---------------- Small UI pieces ---------------- */

const inputCls =
  "rounded-md border border-gray-700 bg-gray-900 px-3 py-2 text-sm text-gray-200 outline-none focus:border-amber-700";
const iconBtn =
  "rounded-md border border-gray-700 p-2 text-gray-400 transition-colors hover:border-amber-700 hover:text-amber-500 disabled:cursor-not-allowed disabled:opacity-40";

function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: React.ReactNode }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-5" role="dialog" aria-modal="true">
      <div className="w-full max-w-md border border-gray-700 bg-gray-900 p-6">
        <div className="flex items-center justify-between">
          <h2 className="font-bold text-gray-200">{title}</h2>
          <button onClick={onClose} aria-label="Close" className="text-gray-400 hover:text-gray-200">
            <X size={18} />
          </button>
        </div>
        <div className="mt-4">{children}</div>
      </div>
    </div>
  );
}

/* ---------------- Page ---------------- */

export default function AdminUsersPage() {
  const queryClient = useQueryClient();
  const me = useAuthStore((s) => s.user);

  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [role, setRole] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);

  const [banTarget, setBanTarget] = useState<AdminUser | null>(null);
  const [banReason, setBanReason] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<AdminUser | null>(null);
  const [notice, setNotice] = useState<{ text: string; error: boolean } | null>(null);

  // Wait 400ms after typing stops before searching
  useEffect(() => {
    const t = setTimeout(() => {
      setSearch(searchInput.trim());
      setPage(1);
    }, 400);
    return () => clearTimeout(t);
  }, [searchInput]);

  const params = new URLSearchParams({ search, role, status, page: String(page), page_size: "10" });

  const { data, isPending, isError, error, refetch, isFetching } = useQuery({
    queryKey: ["admin-users", search, role, status, page],
    queryFn: () => api<UsersResponse>(`/admin/users?${params}`),
    placeholderData: keepPreviousData,
    retry: false,
  });

  const action = useMutation({
    mutationFn: (v: { path: string; method: string; body?: unknown; done: string }) =>
      api(v.path, { method: v.method, body: v.body ? JSON.stringify(v.body) : undefined }),
    onSuccess: (_d, v) => {
      setNotice({ text: v.done, error: false });
      setBanTarget(null);
      setDeleteTarget(null);
      queryClient.invalidateQueries({ queryKey: ["admin-users"] });
    },
    onError: (e: Error) => setNotice({ text: e.message, error: true }),
  });

  const act = (path: string, method: string, done: string, body?: unknown) =>
    action.mutate({ path, method, done, body });

  const users = data?.users ?? [];
  const totalPages = data ? Math.max(1, Math.ceil(data.total / data.page_size)) : 1;
  const isMe = (u: AdminUser) => u.user_name === me?.user_name;

  return (
    <main className="min-h-screen bg-gray-800 px-5 pt-14 font-jetbrains text-gray-300">
      <section className="mx-auto max-w-6xl py-12">
        <p className="text-sm font-bold uppercase tracking-[0.25em] text-amber-700">Admin</p>
        <h1 className="mt-2 text-3xl font-bold text-gray-200">User management</h1>

        {/* Stat cards */}
        <div className="mt-8 grid gap-4 sm:grid-cols-3">
          {[
            { label: "Total users", value: data?.counts.total, icon: Users },
            { label: "Banned", value: data?.counts.banned, icon: Ban },
            { label: "Staff (agent + admin)", value: data?.counts.staff, icon: ShieldCheck },
          ].map(({ label, value, icon: Icon }) => (
            <div key={label} className="border border-gray-700 bg-gray-900 p-5">
              <Icon size={22} className="text-amber-700" />
              <p className="mt-3 text-2xl font-bold text-gray-200">{value ?? "—"}</p>
              <p className="text-xs text-gray-400">{label}</p>
            </div>
          ))}
        </div>

        {/* Toolbar */}
        <div className="mt-8 flex flex-col gap-3 md:flex-row md:items-center">
          <div className="relative flex-1">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
            <input
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search username or email"
              className={`${inputCls} w-full pl-9`}
            />
          </div>
          <select
            value={role}
            onChange={(e) => { setRole(e.target.value); setPage(1); }}
            className={inputCls}
            aria-label="Filter by role"
          >
            <option value="">All roles</option>
            {ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
          </select>
          <select
            value={status}
            onChange={(e) => { setStatus(e.target.value); setPage(1); }}
            className={inputCls}
            aria-label="Filter by status"
          >
            <option value="">All statuses</option>
            <option value="active">Active</option>
            <option value="banned">Banned</option>
          </select>
          <button
            onClick={() => exportCsv(users)}
            disabled={users.length === 0}
            className={`${iconBtn} inline-flex items-center gap-2 px-3 text-sm`}
          >
            <Download size={16} /> CSV
          </button>
        </div>

        {notice && (
          <p
            role="status"
            className={`mt-4 border px-4 py-2 text-sm ${
              notice.error ? "border-red-700/50 text-red-400" : "border-amber-700/50 text-amber-500"
            }`}
          >
            {notice.text}
          </p>
        )}

        {/* Table */}
        <div className={`mt-4 overflow-x-auto border border-gray-700 bg-gray-900 ${isFetching ? "opacity-70" : ""}`}>
          {isPending ? (
            <p className="p-8 text-center text-gray-400">Loading users…</p>
          ) : isError ? (
            <div className="p-8 text-center">
              <p className="text-red-400">{error.message}</p>
              <button onClick={() => refetch()} className={`${iconBtn} mt-3 px-4 text-sm`}>Try again</button>
            </div>
          ) : users.length === 0 ? (
            <p className="p-8 text-center text-gray-400">No users match these filters.</p>
          ) : (
            <table className="w-full min-w-205 text-left text-sm">
              <thead className="border-b border-gray-700 text-xs uppercase tracking-wider text-gray-500">
                <tr>
                  <th className="px-4 py-3">User</th>
                  <th className="px-4 py-3">Role</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Tests</th>
                  <th className="px-4 py-3">Joined</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u.id} className="border-b border-gray-800 last:border-0">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full border border-gray-700 bg-gray-800 text-amber-700">
                          {u.avatar_url ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img src={u.avatar_url} alt="" className="h-full w-full object-cover" />
                          ) : (
                            <UserRound size={18} />
                          )}
                        </div>
                        <div>
                          <p className="font-bold text-gray-200">
                            {u.user_name} {isMe(u) && <span className="text-xs text-amber-700">(you)</span>}
                          </p>
                          <p className="text-xs text-gray-400">{u.email}</p>
                        </div>
                      </div>
                    </td>

                    <td className="px-4 py-3">
                      <select
                        value={u.role}
                        disabled={isMe(u) || action.isPending}
                        onChange={(e) =>
                          act(`/admin/users/${u.id}/role`, "PATCH", `${u.user_name} is now ${e.target.value}`, { role: e.target.value })
                        }
                        className={`${inputCls} py-1 disabled:opacity-40`}
                        aria-label={`Role of ${u.user_name}`}
                      >
                        {ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
                      </select>
                    </td>

                    <td className="px-4 py-3">
                      {u.is_banned ? (
                        <span title={u.ban_reason ?? "No reason given"} className="rounded bg-red-950/50 px-2 py-1 text-xs font-bold text-red-400">
                          Banned
                        </span>
                      ) : (
                        <span className="rounded bg-emerald-950/50 px-2 py-1 text-xs font-bold text-emerald-400">
                          Active
                        </span>
                      )}
                    </td>

                    <td className="px-4 py-3 text-gray-400">{u.tests_completed}</td>
                    <td className="px-4 py-3 text-gray-400">{new Date(u.created_at).toLocaleDateString()}</td>

                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-2">
                        {u.is_banned ? (
                          <button
                            title="Unban"
                            aria-label={`Unban ${u.user_name}`}
                            disabled={isMe(u) || action.isPending}
                            onClick={() => act(`/admin/users/${u.id}/unban`, "POST", `${u.user_name} unbanned`)}
                            className={iconBtn}
                          >
                            <UserCheck size={16} />
                          </button>
                        ) : (
                          <button
                            title="Ban"
                            aria-label={`Ban ${u.user_name}`}
                            disabled={isMe(u) || action.isPending}
                            onClick={() => { setBanReason(""); setBanTarget(u); }}
                            className={iconBtn}
                          >
                            <Ban size={16} />
                          </button>
                        )}
                        <button
                          title="Force logout"
                          aria-label={`Log ${u.user_name} out`}
                          disabled={isMe(u) || action.isPending}
                          onClick={() => act(`/admin/users/${u.id}/logout`, "POST", `${u.user_name} was logged out everywhere`)}
                          className={iconBtn}
                        >
                          <LogOut size={16} />
                        </button>
                        <button
                          title="Delete"
                          aria-label={`Delete ${u.user_name}`}
                          disabled={isMe(u) || action.isPending}
                          onClick={() => setDeleteTarget(u)}
                          className={`${iconBtn} hover:border-red-700 hover:text-red-400`}
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {/* Pagination */}
        <div className="mt-4 flex items-center justify-between text-sm text-gray-400">
          <span>{data ? `${data.total} user${data.total === 1 ? "" : "s"}` : ""}</span>
          <div className="flex items-center gap-3">
            <button onClick={() => setPage((p) => p - 1)} disabled={page <= 1} className={`${iconBtn} px-3`}>
              Prev
            </button>
            <span>Page {page} of {totalPages}</span>
            <button onClick={() => setPage((p) => p + 1)} disabled={page >= totalPages} className={`${iconBtn} px-3`}>
              Next
            </button>
          </div>
        </div>
      </section>

      {/* Ban modal */}
      {banTarget && (
        <Modal title={`Ban ${banTarget.user_name}?`} onClose={() => setBanTarget(null)}>
          <p className="text-sm text-gray-400">They will be logged out and blocked. You can unban them later.</p>
          <textarea
            value={banReason}
            onChange={(e) => setBanReason(e.target.value)}
            maxLength={200}
            rows={3}
            placeholder="Reason (optional)"
            className={`${inputCls} mt-3 w-full`}
          />
          <div className="mt-4 flex justify-end gap-2">
            <button onClick={() => setBanTarget(null)} className={`${iconBtn} px-4 text-sm`}>Cancel</button>
            <button
              disabled={action.isPending}
              onClick={() => act(`/admin/users/${banTarget.id}/ban`, "POST", `${banTarget.user_name} banned`, { reason: banReason })}
              className="rounded-md bg-red-700 px-4 py-2 text-sm font-bold text-white hover:bg-red-600 disabled:opacity-50"
            >
              {action.isPending ? "Banning…" : "Ban user"}
            </button>
          </div>
        </Modal>
      )}

      {/* Delete modal */}
      {deleteTarget && (
        <Modal title={`Delete ${deleteTarget.user_name}?`} onClose={() => setDeleteTarget(null)}>
          <p className="text-sm text-gray-400">
            This permanently deletes the account and its data. It can&apost be undone. Consider banning instead.
          </p>
          <div className="mt-4 flex justify-end gap-2">
            <button onClick={() => setDeleteTarget(null)} className={`${iconBtn} px-4 text-sm`}>Cancel</button>
            <button
              disabled={action.isPending}
              onClick={() => act(`/admin/users/${deleteTarget.id}`, "DELETE", `${deleteTarget.user_name} deleted`)}
              className="rounded-md bg-red-700 px-4 py-2 text-sm font-bold text-white hover:bg-red-600 disabled:opacity-50"
            >
              {action.isPending ? "Deleting…" : "Delete forever"}
            </button>
          </div>
        </Modal>
      )}
    </main>
  );
}