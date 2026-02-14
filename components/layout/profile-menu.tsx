"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { User, Users, Bell, LogOut, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

export function ProfileMenu() {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }

    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isOpen]);

  const handleSignOut = () => {
    setIsOpen(false);
    alert("Sign out functionality would be implemented here");
  };

  return (
    <div className="relative z-[100]" ref={containerRef}>
      <button
        type="button"
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          setIsOpen((prev) => !prev);
        }}
        onMouseDown={(e) => e.stopPropagation()}
        className="group relative flex w-full min-w-0 cursor-pointer items-center gap-2 rounded-lg border-0 bg-transparent px-3 py-2 text-left text-sm font-medium text-gray-900 outline-none transition-colors focus:ring-2 focus:ring-gray-200 focus:ring-offset-1"
      >
        {/* Background layer so hover works over entire area including text */}
        <span
          className="pointer-events-none absolute inset-0 rounded-lg bg-gray-100 opacity-0 transition-opacity group-hover:opacity-100"
          aria-hidden
        />
        <div className="relative z-10 h-8 w-8 shrink-0 rounded-full bg-gray-300" />
        <span className="relative z-10 min-w-0 flex-1">Admin User</span>
        <ChevronDown
          className={cn("relative z-10 h-4 w-4 shrink-0 text-gray-700 transition-transform duration-200", isOpen && "rotate-180")}
        />
      </button>

      {isOpen && (
        <div className="absolute right-0 top-full z-[101] mt-1 w-56 rounded-md border border-gray-200 bg-white py-1 shadow-lg">
          <Link
            href="/profile"
            className="flex items-center gap-3 px-3 py-2 text-sm text-gray-900 hover:bg-gray-100"
            onClick={() => setIsOpen(false)}
          >
            <User className="h-4 w-4" />
            Profile
          </Link>
          <Link
            href="/team"
            className="flex items-center gap-3 px-3 py-2 text-sm text-gray-900 hover:bg-gray-100"
            onClick={() => setIsOpen(false)}
          >
            <Users className="h-4 w-4" />
            Team
          </Link>
          <Link
            href="/notifications"
            className="flex items-center gap-3 px-3 py-2 text-sm text-gray-900 hover:bg-gray-100"
            onClick={() => setIsOpen(false)}
          >
            <Bell className="h-4 w-4" />
            Notifications
          </Link>
          <div className="my-1 border-t border-gray-100" />
          <button
            type="button"
            onClick={handleSignOut}
            className="flex w-full items-center gap-3 px-3 py-2 text-left text-sm text-red-600 hover:bg-red-50"
          >
            <LogOut className="h-4 w-4" />
            Sign out
          </button>
        </div>
      )}
    </div>
  );
}
