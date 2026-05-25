"use client";

import React, { useState, useRef } from "react";

interface ImageUploaderProps {
  onFileSelected: (file: File) => void;
  selectedFile: File | null;
  onClear: () => void;
  isLoading: boolean;
}

export const ImageUploader: React.FC<ImageUploaderProps> = ({
  onFileSelected,
  selectedFile,
  onClear,
  isLoading,
}) => {
  const [isDragActive, setIsDragActive] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const processFile = (file: File) => {
    setError(null);
    const validTypes = ["image/jpeg", "image/png", "image/webp", "image/jpg"];
    if (!validTypes.includes(file.type)) {
      setError("Please select a valid image (JPEG, JPG, PNG, or WebP).");
      return;
    }
    const maxSize = 10 * 1024 * 1024; // 10MB
    if (file.size > maxSize) {
      setError("Image size exceeds 10MB limit.");
      return;
    }
    onFileSelected(file);
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (isLoading) return;
    if (e.type === "dragenter" || e.type === "dragover") {
      setIsDragActive(true);
    } else if (e.type === "dragleave") {
      setIsDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragActive(false);
    if (isLoading) return;
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (isLoading) return;
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
    }
  };

  return (
    <div className="w-full">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleInputChange}
        disabled={isLoading}
        className="hidden"
      />

      <div
        onDragEnter={handleDrag}
        onDragOver={handleDrag}
        onDragLeave={handleDrag}
        onDrop={handleDrop}
        onClick={() => !selectedFile && !isLoading && fileInputRef.current?.click()}
        className={`relative flex flex-col items-center justify-center min-h-[220px] rounded-2xl border-2 border-dashed p-6 text-center transition-all duration-300 ${
          selectedFile
            ? "border-teal-500/40 bg-teal-950/10 cursor-default"
            : "border-slate-800 bg-slate-900/40 hover:border-teal-500/40 hover:bg-slate-900/60 cursor-pointer"
        } ${isDragActive ? "border-teal-400 bg-teal-500/10" : ""} ${
          isLoading ? "opacity-50 pointer-events-none" : ""
        }`}
      >
        {selectedFile ? (
          <div className="flex flex-col items-center space-y-4 w-full">
            <div className="relative w-36 h-36 rounded-lg overflow-hidden border border-slate-700 bg-black">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={URL.createObjectURL(selectedFile)}
                alt="Selected Knee Radiograph"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="text-center">
              <p className="text-sm font-medium text-slate-200 truncate max-w-[250px] mx-auto">
                {selectedFile.name}
              </p>
              <p className="text-xs text-slate-500 font-mono mt-0.5">
                {(selectedFile.size / (1024 * 1024)).toFixed(2)} MB
              </p>
            </div>
            {!isLoading && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onClear();
                }}
                className="px-4 py-1.5 rounded-lg text-xs font-semibold bg-rose-500/10 border border-rose-500/30 text-rose-400 hover:bg-rose-500/20 active:scale-95 transition"
              >
                Choose Another Image
              </button>
            )}
          </div>
        ) : (
          <div className="space-y-3">
            <div className="mx-auto w-12 h-12 flex items-center justify-center rounded-xl bg-slate-950 border border-slate-800 text-slate-400 group-hover:text-teal-400">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={1.5}
                stroke="currentColor"
                className="w-6 h-6 text-teal-400"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M12 9v6m3-3H9m12 0a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
            </div>
            <div>
              <p className="text-sm font-medium text-slate-200">
                Drag and drop a knee radiograph image, or{" "}
                <span className="text-teal-400 font-semibold">browse</span>
              </p>
              <p className="text-xs text-slate-500 mt-1 font-mono">
                Supports PNG, JPEG, WebP (Max 10MB)
              </p>
            </div>
          </div>
        )}

        {error && (
          <div className="mt-4 text-xs font-medium text-rose-400 bg-rose-950/30 border border-rose-500/20 rounded-lg px-3 py-1.5">
            {error}
          </div>
        )}
      </div>
    </div>
  );
};
