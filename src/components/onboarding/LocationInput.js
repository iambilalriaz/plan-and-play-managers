"use client";

import { useState } from "react";
import { parseGoogleMapsLink } from "@/lib/googleLocation";
import { MdCheckCircle, MdError, MdLocationOn } from "react-icons/md";

export default function LocationInput({ value, onChange }) {
  const [coords, setCoords] = useState(null);
  const [error, setError] = useState(false);

  const handleChange = (e) => {
    const link = e.target.value;
    onChange(link);

    if (!link.trim()) {
      setCoords(null);
      setError(false);
      return;
    }

    const parsed = parseGoogleMapsLink(link);
    if (parsed) {
      setCoords(parsed);
      setError(false);
    } else {
      setCoords(null);
      setError(true);
    }
  };

  return (
    <div>
      <label className="mb-1.5 block text-sm font-medium text-gray-700">
        <MdLocationOn className="mr-1 inline text-lg" />
        Google Maps Link
      </label>
      <input
        type="url"
        value={value}
        onChange={handleChange}
        placeholder="Paste your Google Maps location link here"
        className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm focus:border-green-500 focus:ring-1 focus:ring-green-500 focus:outline-none"
      />

      {/* Validation feedback */}
      {coords && (
        <p className="mt-1.5 flex items-center gap-1 text-xs text-green-600">
          <MdCheckCircle />
          Location detected: {coords.lat.toFixed(4)}, {coords.lng.toFixed(4)}
        </p>
      )}
      {error && (
        <p className="mt-1.5 flex items-center gap-1 text-xs text-red-500">
          <MdError />
          Could not extract coordinates. Please paste a valid Google Maps link.
        </p>
      )}
    </div>
  );
}
