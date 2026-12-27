"use client";

import Image from "next/image";
import {
  useRef,
  useState,
  type ChangeEvent,
  type DragEvent,
} from "react";
import { createClient } from "@/lib/supabase/client";

const maxImageSize = 5 * 1024 * 1024;
const imageExtensions: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/jpg": "jpg",
  "image/pjpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};
const extensionsByName: Record<string, string> = {
  jpg: "jpg",
  jpeg: "jpg",
  png: "png",
  webp: "webp",
};
const imageTypesByExtension: Record<string, string> = {
  jpg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
};

function getImageExtension(file: File) {
  const extensionSeparator = file.name.lastIndexOf(".");
  const rawFileExtension =
    extensionSeparator > 0
      ? file.name.slice(extensionSeparator + 1).toLowerCase()
      : "";
  const fileExtension = extensionsByName[rawFileExtension];
  const mimeType = file.type.toLowerCase();
  const mimeExtension = mimeType ? imageExtensions[mimeType] : null;

  if (
    (rawFileExtension && !fileExtension) ||
    (mimeType && !mimeExtension) ||
    (fileExtension && mimeExtension && fileExtension !== mimeExtension)
  ) {
    return null;
  }

  return mimeExtension ?? fileExtension ?? null;
}

function formatFileSize(size: number) {
  if (size >= 1024 * 1024) {
    const megabytes = Math.ceil((size / (1024 * 1024)) * 10) / 10;
    return `${megabytes.toFixed(1)}MB`;
  }

  return `${Math.max(1, Math.ceil(size / 1024))}KB`;
}

export default function CoverImageField({
  bucket,
  userId,
  value,
  onChange,
  isSaving,
  onUploadingChange,
  fieldName = "cover_image_url",
  label = "Cover image",
  previewAlt = "Cover image preview",
}: {
  bucket: string;
  userId: string;
  value: string;
  onChange: (value: string) => void;
  isSaving: boolean;
  onUploadingChange: (isUploading: boolean) => void;
  fieldName?: string;
  label?: string;
  previewAlt?: string;
}) {
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [selectedFile, setSelectedFile] = useState<{
    name: string;
    size: string;
  } | null>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);
  const isBusy = isUploading || isSaving;

  async function uploadImage(file: File) {
    if (isBusy) {
      return;
    }

    setUploadError(null);
    setSelectedFile({ name: file.name, size: formatFileSize(file.size) });

    if (file.size > maxImageSize) {
      setUploadError(
        `Image is ${formatFileSize(file.size)}. Limit is 5MB. Please choose a smaller image.`,
      );
      return;
    }

    const extension = getImageExtension(file);

    if (!extension) {
      setUploadError("Only JPG, PNG or WebP images are allowed.");
      return;
    }

    setIsUploading(true);
    onUploadingChange(true);

    try {
      const supabase = createClient();
      const filePath = `${userId}/${globalThis.crypto.randomUUID()}.${extension}`;
      const { data, error } = await supabase.storage
        .from(bucket)
        .upload(filePath, file, {
          cacheControl: "3600",
          contentType: imageTypesByExtension[extension],
          upsert: false,
        });

      if (error) {
        setUploadError(`Image upload failed: ${error.message}`);
        return;
      }

      const { data: publicUrlData } = supabase.storage
        .from(bucket)
        .getPublicUrl(data.path);

      if (!publicUrlData.publicUrl) {
        setUploadError("Image uploaded, but its public URL could not be created.");
        return;
      }

      onChange(publicUrlData.publicUrl);
    } catch (error) {
      setUploadError(
        error instanceof Error
          ? `Image upload failed: ${error.message}`
          : "Image upload failed. Please try again.",
      );
    } finally {
      setIsUploading(false);
      onUploadingChange(false);
    }
  }

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.currentTarget.files?.[0];
    event.currentTarget.value = "";

    if (file) {
      void uploadImage(file);
    }
  }

  function handleImageDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    const file = event.dataTransfer.files[0];

    if (file) {
      void uploadImage(file);
    }
  }

  return (
    <div>
      <label
        htmlFor="cover-image-upload"
        className="mb-1.5 block text-sm font-semibold text-[#1F2937]"
      >
        {label}
      </label>
      <input type="hidden" name={fieldName} value={value} />
      <div
        onDragOver={(event) => event.preventDefault()}
        onDrop={handleImageDrop}
        className="rounded-xl border-2 border-dashed border-[#E5E7EB] bg-[#F9FAFB] p-4 sm:p-5"
      >
        {value ? (
          <Image
            src={value}
            alt={previewAlt}
            width={640}
            height={360}
            unoptimized
            className="mb-4 max-h-64 w-full rounded-lg object-cover"
          />
        ) : (
          <p className="mb-3 text-sm text-[#1F2937]/75">
            Drop an image here or choose a file.
          </p>
        )}
        <div className="flex flex-wrap items-center gap-3">
          <label
            htmlFor="cover-image-upload"
            className={`inline-flex cursor-pointer items-center rounded-lg bg-[#2F4A2A] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#22371F] ${
              isBusy ? "cursor-not-allowed opacity-60" : ""
            }`}
          >
            {isUploading
              ? "Uploading image..."
              : value
                ? "Change image"
                : "Choose image"}
          </label>
          {value ? (
            <button
              type="button"
              disabled={isBusy}
              onClick={() => {
                onChange("");
                setUploadError(null);
                setSelectedFile(null);
                if (imageInputRef.current) {
                  imageInputRef.current.value = "";
                }
              }}
              className="rounded-lg border border-[#2F4A2A] px-4 py-2.5 text-sm font-semibold text-[#2F4A2A] hover:bg-[#EAF2E6] disabled:cursor-not-allowed disabled:opacity-60"
            >
              Remove image
            </button>
          ) : null}
        </div>
        <input
          ref={imageInputRef}
          id="cover-image-upload"
          type="file"
          accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
          disabled={isBusy}
          onChange={handleFileChange}
          className="sr-only"
        />
        <p className="mt-3 text-xs text-[#1F2937]/70">
          JPG, PNG or WebP. Max 5MB. Recommended size 1200 x 800px.
        </p>
        {selectedFile ? (
          <p className="mt-2 break-all text-xs text-[#1F2937]/70">
            Selected file: <strong>{selectedFile.name}</strong> ({selectedFile.size})
          </p>
        ) : null}
        <p className="mt-3 text-xs text-[#1F2937]/70">
          Removing an image clears its reference but leaves the file in storage.
        </p>
      </div>
      {isUploading ? (
        <p className="mt-2 text-sm font-medium text-[#1F2937]" role="status">
          Uploading image. Please wait before saving.
        </p>
      ) : null}
      {uploadError ? (
        <p
          role="alert"
          className="mt-2 rounded-lg border border-[#E5E7EB] bg-[#F9FAFB] px-4 py-3 text-sm font-semibold text-[#1F2937]"
        >
          {uploadError}
        </p>
      ) : null}
    </div>
  );
}
