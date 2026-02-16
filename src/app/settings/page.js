"use client";

import AppShell from "@/components/layout/AppShell";
import ArenaForm from "@/components/onboarding/ArenaForm";

export default function SettingsPage() {
  return (
    <AppShell>
      <div className="mx-auto max-w-2xl">
        <h1 className="mb-6 text-2xl font-bold text-gray-900">
          Arena Settings
        </h1>
        <div className="rounded-2xl bg-white p-6 shadow-sm">
          <ArenaForm />
        </div>
      </div>
    </AppShell>
  );
}
