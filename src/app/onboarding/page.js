import ArenaForm from "@/components/onboarding/ArenaForm";
import { MdSportsCricket } from "react-icons/md";

export default function OnboardingPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-emerald-100 px-4 py-8">
      <div className="mx-auto w-full max-w-2xl">
        {/* Header */}
        <div className="mb-6 flex flex-col items-center gap-2">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-green-100">
            <MdSportsCricket className="text-2xl text-green-600" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900">
            Set Up Your Arena
          </h1>
          <p className="text-center text-sm text-gray-500">
            Fill in your arena details to get started with Plan & Play
          </p>
        </div>

        {/* Form Card */}
        <div className="rounded-2xl bg-white p-6 shadow-xl sm:p-8">
          <ArenaForm />
        </div>
      </div>
    </div>
  );
}
