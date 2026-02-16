"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import axios from "axios";
import ImageUploader from "./ImageUploader";
import LocationInput from "./LocationInput";
import TimeRangePicker from "./TimeRangePicker";
import {
  MdSportsCricket,
  MdPerson,
  MdPhone,
  MdEmail,
  MdHome,
} from "react-icons/md";

export default function ArenaForm() {
  const { data: session, update: updateSession } = useSession();
  const router = useRouter();

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Form state
  const [arenaName, setArenaName] = useState("");
  const [googleLink, setGoogleLink] = useState("");
  const [address, setAddress] = useState("");
  const [images, setImages] = useState([]); // { file, preview } objects
  const [ownerName, setOwnerName] = useState(session?.user?.name || "");
  const [ownerPhone, setOwnerPhone] = useState("");
  const [nets, setNets] = useState(1);
  const [openingTime, setOpeningTime] = useState("");
  const [closingTime, setClosingTime] = useState("");
  const [existingImages, setExistingImages] = useState([]);

  const isEditing = !!session?.user?.onboarded;

  // Fetch existing arena data when editing
  useEffect(() => {
    if (!session?.user?.arenaId) return;
    axios
      .get("/api/arena")
      .then((res) => {
        const arena = res.data.arena;
        if (arena) {
          setArenaName(arena.name || "");
          setGoogleLink(arena.location?.googleLink || "");
          setAddress(arena.address || "");
          setOwnerName(arena.ownerName || session?.user?.name || "");
          setOwnerPhone(arena.ownerPhone || "");
          setNets(arena.nets || 1);
          setOpeningTime(arena.openingTime || "");
          setClosingTime(arena.closingTime || "");
          if (arena.images?.length > 0) {
            setExistingImages(arena.images);
            setImages(arena.images.map((url) => ({ url })));
          }
        }
      })
      .catch(console.error);
  }, [session?.user?.arenaId]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      // Validate required fields
      if (!arenaName || !address || !openingTime || !closingTime) {
        setError("Please fill in all required fields.");
        setLoading(false);
        return;
      }

      // Step 1: Handle images - keep existing URLs, upload new files
      const keptUrls = images.filter((img) => img.url && !img.file).map((img) => img.url);
      const newFiles = images.filter((img) => img.file);

      let uploadedUrls = [];
      if (newFiles.length > 0) {
        const formData = new FormData();
        newFiles.forEach((img) => formData.append("images", img.file));

        const uploadRes = await axios.post("/api/arena/images", formData);
        uploadedUrls = uploadRes.data.urls;
      }

      const imageUrls = [...keptUrls, ...uploadedUrls];

      // Step 2: Submit onboarding data
      await axios.post("/api/manager/onboarding", {
        arenaName,
        googleLink,
        address,
        images: imageUrls,
        ownerName: ownerName || session?.user?.name,
        ownerPhone,
        nets,
        openingTime,
        closingTime,
      });

      // Step 3: Refresh session to pick up onboarded=true
      await updateSession();

      // Step 4: Redirect to calendar
      router.push("/calendar");
      router.refresh();
    } catch (err) {
      console.error("Onboarding error:", err);
      setError(
        err.response?.data?.error || "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      {/* Error message */}
      {error && (
        <div className="rounded-lg bg-red-50 p-3 text-sm text-red-600">
          {error}
        </div>
      )}

      {/* Section 1: Arena Details */}
      <section>
        <h2 className="mb-4 text-lg font-semibold text-gray-800">
          Arena Details
        </h2>
        <div className="space-y-4">
          {/* Arena Name */}
          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-700">
              <MdSportsCricket className="mr-1 inline text-lg" />
              Arena Name *
            </label>
            <input
              type="text"
              value={arenaName}
              onChange={(e) => setArenaName(e.target.value)}
              placeholder="e.g., Thunder Cricket Arena"
              required
              className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm focus:border-green-500 focus:ring-1 focus:ring-green-500 focus:outline-none"
            />
          </div>

          {/* Google Location */}
          <LocationInput value={googleLink} onChange={setGoogleLink} />

          {/* Address */}
          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-700">
              <MdHome className="mr-1 inline text-lg" />
              Address *
            </label>
            <textarea
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="Full arena address"
              rows={2}
              required
              className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm focus:border-green-500 focus:ring-1 focus:ring-green-500 focus:outline-none"
            />
          </div>
        </div>
      </section>

      {/* Section 2: Images */}
      <section>
        <h2 className="mb-4 text-lg font-semibold text-gray-800">
          Arena Images
        </h2>
        <ImageUploader images={images} onImagesChange={setImages} />
      </section>

      {/* Section 3: Owner Info */}
      <section>
        <h2 className="mb-4 text-lg font-semibold text-gray-800">
          Owner Information
        </h2>
        <div className="space-y-4">
          {/* Owner Name */}
          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-700">
              <MdPerson className="mr-1 inline text-lg" />
              Owner Name
            </label>
            <input
              type="text"
              value={ownerName}
              onChange={(e) => setOwnerName(e.target.value)}
              className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm focus:border-green-500 focus:ring-1 focus:ring-green-500 focus:outline-none"
            />
          </div>

          {/* Owner Phone */}
          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-700">
              <MdPhone className="mr-1 inline text-lg" />
              Owner Phone
            </label>
            <input
              type="tel"
              value={ownerPhone}
              onChange={(e) => {
                const val = e.target.value.replace(/[^0-9+]/g, "");
                setOwnerPhone(val);
              }}
              placeholder="e.g., +923001234567"
              className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm focus:border-green-500 focus:ring-1 focus:ring-green-500 focus:outline-none"
            />
          </div>

          {/* Owner Email (prefilled & disabled) */}
          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-700">
              <MdEmail className="mr-1 inline text-lg" />
              Owner Email
            </label>
            <input
              type="email"
              value={session?.user?.email || ""}
              disabled
              className="w-full cursor-not-allowed rounded-lg border border-gray-200 bg-gray-100 px-3 py-2.5 text-sm text-gray-500"
            />
          </div>
        </div>
      </section>

      {/* Section 4: Operations */}
      <section>
        <h2 className="mb-4 text-lg font-semibold text-gray-800">
          Arena Operations
        </h2>
        <div className="space-y-4">
          {/* Number of Nets */}
          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-700">
              Number of Nets *
            </label>
            <select
              value={nets}
              onChange={(e) => setNets(parseInt(e.target.value))}
              required
              className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm focus:border-green-500 focus:ring-1 focus:ring-green-500 focus:outline-none"
            >
              {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </select>
          </div>

          {/* Operating Hours */}
          <TimeRangePicker
            openingTime={openingTime}
            closingTime={closingTime}
            onOpeningChange={setOpeningTime}
            onClosingChange={setClosingTime}
          />
        </div>
      </section>

      {/* Submit */}
      <button
        type="submit"
        disabled={loading}
        className="w-full rounded-lg bg-green-600 px-4 py-3 text-sm font-medium text-white transition-colors hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {loading
          ? isEditing ? "Saving changes..." : "Setting up your arena..."
          : isEditing ? "Save Changes" : "Complete Setup"}
      </button>
    </form>
  );
}
