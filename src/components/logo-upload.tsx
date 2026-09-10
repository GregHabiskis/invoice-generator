"use client";

import { useCallback, useRef } from "react";
import Image from "next/image";

interface LogoUploadProps {
  logoUrl: string | null;
  onLogoChange: (url: string | null) => void;
}

export function LogoUpload({ logoUrl, onLogoChange }: LogoUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFile = useCallback(
    (file: File) => {
      if (!file.type.startsWith("image/")) return;
      const reader = new FileReader();
      reader.onload = (e) => {
        onLogoChange(e.target?.result as string);
      };
      reader.readAsDataURL(file);
    },
    [onLogoChange]
  );

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      const file = e.dataTransfer.files[0];
      if (file) handleFile(file);
    },
    [handleFile]
  );

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  }, []);

  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) handleFile(file);
    },
    [handleFile]
  );

  return (
    <div className="space-y-2">
      <label className="text-sm font-medium text-gray-700">Company Logo</label>
      <div
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onClick={() => inputRef.current?.click()}
        className="relative flex cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed border-gray-300 bg-gray-50 p-4 transition-colors hover:border-green-400 hover:bg-green-50/30"
      >
        {logoUrl ? (
          <div className="relative h-16 w-full max-w-[200px]">
            <Image
              src={logoUrl}
              alt="Company logo"
              fill
              className="object-contain"
              unoptimized
            />
          </div>
        ) : (
          <div className="text-center">
            <p className="text-sm text-gray-500">Click or drag to upload logo</p>
            <p className="mt-1 text-xs text-gray-400">PNG, JPG, SVG</p>
          </div>
        )}
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          onChange={handleChange}
          className="hidden"
        />
      </div>
      {logoUrl && (
        <button
          type="button"
          onClick={() => onLogoChange(null)}
          className="text-xs text-red-500 hover:text-red-700"
        >
          Remove logo
        </button>
      )}
    </div>
  );
}
