"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  ClipboardList,
  Receipt,
  FileText,
  BarChart3,
  Download,
  Settings,
  PanelLeftClose,
  PanelLeftOpen,
} from "lucide-react";
import { cn } from "@/lib/utils";

const navigation = [
  { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { name: "Review Queue", href: "/review-queue", icon: ClipboardList },
  { name: "Transactions", href: "/transactions", icon: Receipt },
  { name: "Receipts", href: "/receipts", icon: FileText },
  { name: "Reports", href: "/reports", icon: BarChart3 },
  { name: "Exports", href: "/exports", icon: Download },
  { name: "Settings", href: "/settings", icon: Settings },
];

function MatchboxLogo({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 40 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden
    >
      {/* Matchbox sleeve/box - outer */}
      <rect x="2" y="4" width="36" height="24" rx="2" fill="#1a1a1a" />
      <rect x="4" y="6" width="32" height="20" rx="1" fill="#2d2d2d" />
      {/* Inner drawer / label stripe */}
      <rect x="6" y="8" width="28" height="6" rx="1" fill="#dc2626" />
      <rect x="8" y="10" width="24" height="2" fill="#fef2f2" opacity="0.9" />
      {/* Matchstick hint - top */}
      <rect x="18" y="2" width="4" height="8" rx="1" fill="#a16207" />
      <circle cx="20" cy="2" r="1.5" fill="#fef3c7" />
    </svg>
  );
}

const STORAGE_KEY = "matchbook_sidebar_collapsed";

export function Sidebar() {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const [widthTransitionOn, setWidthTransitionOn] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored !== null) setCollapsed(stored === "true");
    const t = setTimeout(() => setWidthTransitionOn(true), 50);
    return () => clearTimeout(t);
  }, []);

  const toggleCollapsed = () => {
    setCollapsed((c) => {
      const next = !c;
      if (typeof window !== "undefined") localStorage.setItem(STORAGE_KEY, String(next));
      return next;
    });
  };

  return (
    <div
      className={cn(
        "flex h-full flex-col border-r bg-gray-50",
        widthTransitionOn && "transition-[width] duration-200 ease-in-out",
        collapsed ? "w-[4.5rem]" : "w-64"
      )}
    >
      <div className="flex h-16 shrink-0 items-center justify-between border-b px-3">
        <Link
          href="/dashboard"
          className="flex min-w-0 items-center gap-3 overflow-hidden"
          aria-label="Matchbook home"
        >
          <MatchboxLogo className="h-8 w-8 shrink-0 text-gray-900" />
          {!collapsed && (
            <span className="truncate text-xl font-bold text-gray-900">Matchbook</span>
          )}
        </Link>
        <button
          type="button"
          onClick={toggleCollapsed}
          className="shrink-0 rounded-lg p-2 text-gray-600 transition-colors hover:bg-gray-200 hover:text-gray-900"
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          {collapsed ? (
            <PanelLeftOpen className="h-5 w-5" />
          ) : (
            <PanelLeftClose className="h-5 w-5" />
          )}
        </button>
      </div>
      <nav className="flex-1 space-y-1 px-2 py-4">
        {navigation.map((item) => {
          const isActive =
            pathname === item.href || (item.href !== "/" && pathname?.startsWith(item.href));
          const Icon = item.icon;
          return (
            <Link
              key={item.name}
              href={item.href}
              title={item.name}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                collapsed && "justify-center px-2",
                isActive ? "bg-gray-900 text-white" : "text-gray-700 hover:bg-gray-100"
              )}
            >
              <Icon className="h-5 w-5 shrink-0" />
              {!collapsed && <span className="truncate">{item.name}</span>}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
