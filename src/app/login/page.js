"use client";

import { signIn, useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { FcGoogle } from "react-icons/fc";
import { MdSportsCricket } from "react-icons/md";

export default function LoginPage() {
  const { data: session, status } = useSession();
  const router = useRouter();

  // Redirect if already logged in
  useEffect(() => {
    if (session) {
      router.push(session.user.onboarded ? "/calendar" : "/onboarding");
    }
  }, [session, router]);

  if (status === "loading") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-green-50 to-emerald-100">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-green-600 border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-green-50 to-emerald-100 px-4">
      <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-xl">
        {/* Logo / Brand */}
        <div className="mb-8 flex flex-col items-center gap-3">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-green-100">
            <MdSportsCricket className="text-3xl text-green-600" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900">Plan & Play</h1>
          <p className="text-center text-sm text-gray-500">
            Manager Portal for Indoor Cricket Arenas
          </p>
        </div>

        {/* Sign-in Button */}
        <button
          onClick={() => signIn("google", { callbackUrl: "/" })}
          className="flex w-full items-center justify-center gap-3 rounded-lg border border-gray-300 bg-white px-4 py-3 text-sm font-medium text-gray-700 shadow-sm transition-colors hover:bg-gray-50"
        >
          <FcGoogle className="text-xl" />
          Sign in with Google
        </button>

        <p className="mt-6 text-center text-xs text-gray-400">
          By signing in, you agree to manage your arena through Plan & Play.
        </p>
      </div>
    </div>
  );
}
