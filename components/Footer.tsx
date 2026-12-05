"use client";

import {
  BriefcaseBusiness,
  FileSpreadsheet,
  InfoIcon,
  Shield,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import AnimatedBtn from "./ButtonStyleAnimation";
import Logo from "./Logo";

function Footer() {
  const pathname = usePathname();

  const navigations = [
    {
      title: "Portfolio",
      url: "https://himel-codes-95.vercel.app/",
      icon: BriefcaseBusiness,
      external: true,
    },
    {
      title: "About",
      url: "/about",
      icon: InfoIcon,
      external: false,
    },
    {
      title: "Stats",
      url: "/stats",
      icon: FileSpreadsheet,
      external: false,
    },
    {
      title: "Privacy Policy",
      url: "/privacy-policy",
      icon: Shield,
      external: false,
    },
  ];

  return (
    <footer className="border-t border-gray-700/70 bg-gray-900 font-jetbrains text-gray-400">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-4 px-4 py-5 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:gap-6 lg:px-8">
        {/* Brand + Tagline */}
        <div className="flex items-center justify-between gap-4 lg:justify-start">
          <Link
            href="/"
            aria-label="TypeRush home"
            className="shrink-0 text-amber-700 transition-opacity hover:opacity-80"
          >
            <Logo />
          </Link>

          <p className="hidden text-xs text-gray-500 sm:block lg:ml-3">
            Type. Practice. Improve.
          </p>
        </div>

        {/* Navigation: 2-column grid on small mobile, inline row on sm+ */}
        <nav aria-label="Footer navigation" className="w-full lg:w-auto">
          <ul className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:items-center sm:justify-start sm:gap-3 lg:justify-center">
            {navigations.map((nav) => {
              const isActive = !nav.external && pathname === nav.url;
              const Icon = nav.icon;

              return (
                <li key={nav.url} className="min-w-0">
                  <Link
                    href={nav.url}
                    target={nav.external ? "_blank" : undefined}
                    rel={nav.external ? "noopener noreferrer" : undefined}
                    aria-current={isActive ? "page" : undefined}
                    title={nav.title}
                    className={`
                      flex w-full items-center justify-center rounded-md
                      px-2 py-1.5 text-xs transition-colors duration-300
                      sm:inline-flex sm:w-auto sm:justify-start sm:px-2.5 sm:py-2 sm:text-sm
                      ${
                        isActive
                          ? "text-amber-400"
                          : "text-gray-400 hover:text-amber-500"
                      }
                    `}
                  >
                    <AnimatedBtn
                      isActive={isActive}
                      LPunctuation="{"
                      RPunctuation="}"
                    >
                      <span className="mx-1 flex items-center gap-1.5 whitespace-nowrap sm:mx-1.5">
                        <Icon size={15} className="shrink-0" aria-hidden="true" />
                        <span>{nav.title}</span>
                      </span>
                    </AnimatedBtn>
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Copyright */}
        <p className="border-t border-gray-800 pt-3 text-center text-[11px] text-gray-500 sm:text-xs lg:shrink-0 lg:border-0 lg:pt-0 lg:text-right">
          © {new Date().getFullYear()} TypeRush. All rights reserved.
        </p>
      </div>
    </footer>
  );
}

export default Footer;