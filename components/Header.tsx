"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  InfoIcon,
  LogIn,
  UserRound,
  CircleUser,
  FileSpreadsheet,
  LogOut,
  ShieldCheck,
} from "lucide-react";
import Logo from "./Logo";
import AnimatedBtn from "./ButtonStyleAnimation";
import { API_URL } from "@/lib/config";
import type { LogInResponse } from "@/models/user";
import { useAuthStore } from "@/store/authStore";
import { useEffect, useState } from "react";
import ConfirmDialog from "./ConfirmDialog";

type User = LogInResponse["user"];

const navigations = [
  { title: "Profile", url: "/profile", icon: CircleUser, external: false },
  { title: "Stats", url: "/stats", icon: FileSpreadsheet, external: false },
  { title: "About", url: "/about", icon: InfoIcon, external: false },
];
const adminNav = {
  title: "Admin",
  url: "/admin/users",
  icon: ShieldCheck,
  external: false,
};
const linkClass = (active: boolean, hideOnMobile = false) => `
  group ${hideOnMobile ? "hidden lg:flex" : "flex"} items-center justify-center
  min-h-10 min-w-10 md:min-h-0 md:min-w-0
  rounded-md py-2
  text-xs md:px-3 md:text-sm
  transition-colors duration-300
  ${active ? "text-amber-400" : "text-gray-800 hover:text-amber-500"}
`;

const getMe = () => fetch(`${API_URL}/user/me`, { credentials: "include" });

export async function fetchUser(): Promise<User | null> {
  let res = await getMe();

  if (res.status === 401) {
    const refresh = await fetch(`${API_URL}/auth/refresh`, {
      method: "POST",
      credentials: "include",
    });

    if (!refresh.ok) return null;
    res = await getMe();
  }

  if (res.status === 401 || res.status === 404) return null;
  if (!res.ok) throw new Error("Could not load user");

  const data = await res.json();
  return data.user as User;
}

function Header() {
  const pathname = usePathname();
  const router = useRouter();
  const queryClient = useQueryClient();
  const [showLogoutDialog, setShowLogoutDialog] = useState<boolean>(false);
  const [isLoggingOut, setIsLoggingOut] = useState<boolean>(false);
  const {
    data: user,
    isPending,
    isError,
  } = useQuery({
    queryKey: ["user"],
    queryFn: fetchUser,
    staleTime: 5 * 60 * 1000,
    retry: false,
  });
  // শুধু sys_admin হলে Admin লিংক যোগ হবে
  const navItems =
    user?.role === "sys_admin" ? [...navigations, adminNav] : navigations;
  const setUser = useAuthStore((state) => state.setUser);

  useEffect(() => {
    if (!isPending && !isError) {
      setUser(user ?? null);
    }
  }, [user, isPending, isError, setUser]);

  const handleLogout = async () => {
    setIsLoggingOut(true);
    try {
      let res = await fetch(`${API_URL}/auth/logout`, {
        method: "POST",
        credentials: "include",
      });

      if (res.status === 401) {
        const refresh = await fetch(`${API_URL}/auth/refresh`, {
          method: "POST",
          credentials: "include",
        });

        if (refresh.ok) {
          res = await fetch(`${API_URL}/auth/logout`, {
            method: "POST",
            credentials: "include",
          });
        }
      }

      if (!res.ok) {
        console.error("Logout API failed:", res.status, await res.text());
      }
    } catch (err) {
      console.error("Logout failed:", err);
    } finally {
      useAuthStore.getState().setUser(null);
      queryClient.setQueryData(["user"], null);

      setIsLoggingOut(false);
      setShowLogoutDialog(false);

      router.replace("/");
      router.refresh();
    }
  };

  return (
    <header
      className="
        fixed inset-x-0 top-0 z-50
        flex h-14 w-full items-center justify-between
        gap-1 bg-amber-700 sm:gap-2
        px-2 sm:px-5 lg:px-24 xl:px-72
        font-jetbrains font-bold text-gray-800
      "
    >
      <Link href="/" aria-label="TypeRush home" className="shrink-0">
        <Logo />
      </Link>

      <nav aria-label="Main navigation" className="shrink-0">
        <ul className="flex items-center gap-0 sm:gap-1">
          {navItems.map((nav) => {
            const isActive = pathname === nav.url;
            const Icon = nav.icon;

            return (
              <li key={nav.url}>
                <Link
                  href={nav.url}
                  target={nav.external ? "_blank" : undefined}
                  rel={nav.external ? "noopener noreferrer" : undefined}
                  aria-label={nav.title}
                  title={nav.title}
                  aria-current={isActive ? "page" : undefined}
                  className={linkClass(isActive)}
                >
                  <AnimatedBtn
                    isActive={isActive}
                    LPunctuation="{"
                    RPunctuation="}"
                  >
                    <span className="mx-1 flex items-center gap-1 whitespace-nowrap md:mx-2">
                      <Icon className="size-5 md:size-4" />
                      <span className="hidden md:inline">{nav.title}</span>
                    </span>
                  </AnimatedBtn>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* User section */}
      <div className="flex shrink-0 items-center gap-0.5 sm:gap-3">
        {user ? (
          <div className="flex items-center gap-0.5 sm:gap-3">
            {/* Username link: only from lg up, the avatar goes to the same page */}
            <Link
              href="/profile"
              aria-label={`${user.user_name}'s profile`}
              className={linkClass(pathname === "/profile", true)}
            >
              <AnimatedBtn
                isActive={pathname === "/profile"}
                LPunctuation="{"
                RPunctuation="}"
              >
                <span className="mx-2 flex items-center gap-1.5 whitespace-nowrap">
                  <span>{user.user_name}</span>
                </span>
              </AnimatedBtn>
            </Link>

            {/* Icon-only below md; the text label shows from md up */}
            <button
              type="button"
              onClick={() => setShowLogoutDialog(true)}
              aria-label="Log out"
              title="Log out"
              className={`${linkClass(false)} cursor-pointer`}
            >
              <AnimatedBtn isActive={false} LPunctuation="{" RPunctuation="}">
                <span className="mx-1 flex items-center justify-center gap-1.5 whitespace-nowrap md:mx-2">
                  <LogOut className="size-5 shrink-0 md:size-4" />
                  <span className="hidden md:inline">Log out</span>
                </span>
              </AnimatedBtn>
            </button>

            <Link
              href="/profile"
              aria-label={`${user.user_name}'s profile`}
              className="ml-1 flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-full bg-amber-900 ring-2 ring-transparent transition hover:ring-amber-400 sm:ml-0 sm:h-9 sm:w-9"
            >
              {user.avatar_url ? (
                <Image
                  src={user.avatar_url}
                  width={36}
                  height={36}
                  priority
                  alt={`${user.user_name}'s avatar`}
                  className="h-full w-full object-cover"
                />
              ) : (
                <UserRound size={20} className="text-amber-100" />
              )}
            </Link>
          </div>
        ) : (
          <Link
            href="/auth/login"
            aria-label="Log in"
            className={linkClass(pathname === "/auth/login")}
          >
            <AnimatedBtn
              isActive={pathname === "/auth/login"}
              LPunctuation="{"
              RPunctuation="}"
            >
              <span className="mx-1 flex items-center gap-1.5 whitespace-nowrap sm:mx-2">
                <LogIn className="size-5 sm:size-4" />
                <span className="inline">Log In</span>
              </span>
            </AnimatedBtn>
          </Link>
        )}
      </div>
      <ConfirmDialog
        open={showLogoutDialog}
        title="Log out?"
        message="Are you sure you want to log out?"
        confirmLabel="Log Out"
        loadingLabel="Logging out..."
        isLoading={isLoggingOut}
        onConfirm={handleLogout}
        onCancel={() => setShowLogoutDialog(false)}
      />
    </header>
  );
}

export default Header;
