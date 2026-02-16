"use client";

import { useState, useRef, useEffect } from "react";
import { useSession, signOut } from "next-auth/react";
import { MdMenu, MdLogout } from "react-icons/md";
import Image from "next/image";

export default function TopBar({ onMenuToggle }) {
  const { data: session } = useSession();
  const [showProfile, setShowProfile] = useState(false);
  const popupRef = useRef(null);

  // Close popup on outside click
  useEffect(() => {
    if (!showProfile) return;
    const handleClick = (e) => {
      if (popupRef.current && !popupRef.current.contains(e.target)) {
        setShowProfile(false);
      }
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, [showProfile]);

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-card-border bg-card-bg px-4 lg:px-6">
      {/* Hamburger — mobile only */}
      <button
        onClick={onMenuToggle}
        className="rounded-lg p-2 text-muted hover:bg-surface lg:hidden"
      >
        <MdMenu size={24} />
      </button>

      {/* Spacer on desktop */}
      <div className="hidden lg:block" />

      {/* Right side: profile */}
      <div className="flex items-center gap-3">
        {/* Profile avatar + popup */}
        <div className="relative" ref={popupRef}>
          <button
            onClick={() => setShowProfile(!showProfile)}
            className="flex items-center gap-2 rounded-lg p-1 transition-colors hover:bg-surface"
          >
            <span className="hidden text-sm font-medium text-foreground sm:block">
              {session?.user?.name}
            </span>
            {session?.user?.image ? (
              <Image
                src={session.user.image}
                alt="Avatar"
                width={32}
                height={32}
                className="rounded-full"
              />
            ) : (
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-green-600 text-sm font-bold text-white">
                {session?.user?.name?.[0] || "?"}
              </div>
            )}
          </button>

          {/* Profile Popup */}
          {showProfile && (
            <div className="absolute right-0 mt-2 w-72 rounded-xl border border-card-border bg-card-bg p-4 shadow-lg">
              <div className="flex items-center gap-3">
                {session?.user?.image ? (
                  <Image
                    src={session.user.image}
                    alt="Avatar"
                    width={48}
                    height={48}
                    className="rounded-full"
                  />
                ) : (
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-green-600 text-lg font-bold text-white">
                    {session?.user?.name?.[0] || "?"}
                  </div>
                )}
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-foreground">
                    {session?.user?.name}
                  </p>
                  <p className="truncate text-xs text-muted">
                    {session?.user?.email}
                  </p>
                </div>
              </div>

              <div className="mt-3 border-t border-card-border pt-3">
                <button
                  onClick={() => signOut({ callbackUrl: "/login" })}
                  className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-red-600 transition-colors hover:bg-red-50"
                >
                  <MdLogout size={18} />
                  Logout
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
