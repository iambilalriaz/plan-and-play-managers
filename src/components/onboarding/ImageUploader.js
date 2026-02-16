"use client";

import { useRef } from "react";
import { MdCloudUpload, MdClose } from "react-icons/md";
import Image from "next/image";

const MAX_IMAGES = 5;

export default function ImageUploader({ images, onImagesChange }) {
  const inputRef = useRef(null);

  const handleFileSelect = (e) => {
    const files = Array.from(e.target.files || []);
    const remaining = MAX_IMAGES - images.length;
    const newFiles = files.slice(0, remaining);

    const newImages = newFiles.map((file) => ({
      file,
      preview: URL.createObjectURL(file),
    }));

    onImagesChange([...images, ...newImages]);
    e.target.value = "";
  };

  const handleRemove = (index) => {
    const updated = [...images];
    if (updated[index].preview?.startsWith("blob:")) {
      URL.revokeObjectURL(updated[index].preview);
    }
    updated.splice(index, 1);
    onImagesChange(updated);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    const files = Array.from(e.dataTransfer.files).filter((f) =>
      f.type.startsWith("image/")
    );
    const remaining = MAX_IMAGES - images.length;
    const newFiles = files.slice(0, remaining);

    const newImages = newFiles.map((file) => ({
      file,
      preview: URL.createObjectURL(file),
    }));

    onImagesChange([...images, ...newImages]);
  };

  return (
    <div>
      {/* Thumbnails */}
      {images.length > 0 && (
        <div className="mb-3 flex flex-wrap gap-3">
          {images.map((img, i) => (
            <div key={i} className="relative h-24 w-24 overflow-hidden rounded-lg border border-gray-200">
              <Image
                src={img.preview || img.url}
                alt={`Arena image ${i + 1}`}
                fill
                className="object-cover"
              />
              <button
                type="button"
                onClick={() => handleRemove(i)}
                className="absolute top-1 right-1 rounded-full bg-red-500 p-0.5 text-white hover:bg-red-600"
              >
                <MdClose size={14} />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Upload area */}
      {images.length < MAX_IMAGES && (
        <div
          onClick={() => inputRef.current?.click()}
          onDrop={handleDrop}
          onDragOver={(e) => e.preventDefault()}
          className="flex cursor-pointer flex-col items-center gap-2 rounded-lg border-2 border-dashed border-gray-300 p-6 text-gray-400 transition-colors hover:border-green-400 hover:text-green-500"
        >
          <MdCloudUpload size={32} />
          <p className="text-sm">
            Click or drag to upload ({images.length}/{MAX_IMAGES})
          </p>
          <p className="text-xs">JPG, PNG, WebP. Max 20MB each.</p>
          <input
            ref={inputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            multiple
            className="hidden"
            onChange={handleFileSelect}
          />
        </div>
      )}
    </div>
  );
}
