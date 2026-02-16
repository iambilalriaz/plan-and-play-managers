"use client";

import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import Link from "next/link";
import {
  MdCalendarToday,
  MdDashboard,
  MdClose,
  MdCardMembership,
  MdLogout,
} from "react-icons/md";
import { IoMdSettings } from "react-icons/io";

const navItems = [
  { href: "/calendar", label: "Bookings", icon: MdCalendarToday },
  { href: "/dashboard", label: "Dashboard", icon: MdDashboard },
  { href: "/dues", label: "Subscription", icon: MdCardMembership },
  { href: "/settings", label: "Arena Settings", icon: IoMdSettings },
];

export default function Sidebar({ open, onClose }) {
  const pathname = usePathname();

  return (
    <>
      {/* Mobile overlay */}
      {open && (
        <div
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed top-0 left-0 z-50 flex h-full w-64 flex-col bg-[#1e293b] text-[#e2e8f0] transition-transform duration-200 lg:translate-x-0 ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Header / Branding */}
        <div className="flex h-16 items-center justify-between border-b border-white/10 px-5">
          <Link href="/calendar" className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-green-600 text-sm font-bold text-white">
              PP
            </div>
            <span className="text-lg font-bold text-white">Plan & Play</span>
          </Link>
          <button onClick={onClose} className="lg:hidden">
            <MdClose size={24} />
          </button>
        </div>

        {/* Navigation */}
        <nav className="mt-4 flex-1 space-y-1 px-3">
          {navItems.map((item) => {
            const isActive = pathname.startsWith(item.href);
            const Icon = item.icon;

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onClose}
                className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                  isActive
                    ? "bg-green-600 text-white"
                    : "text-[#94a3b8] hover:bg-white/10 hover:text-white"
                }`}
              >
                <Icon size={20} />
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Logout */}
        <div className="border-t border-white/10 p-3">
          <button
            onClick={() => signOut({ callbackUrl: "/login" })}
            className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-[#94a3b8] transition-colors hover:bg-white/10 hover:text-white"
          >
            <MdLogout size={20} />
            Logout
          </button>
        </div>
      </aside>
    </>
  );
}
