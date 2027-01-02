"use client";

import { useState } from "react";

interface PostShareButtonsProps {
  title: string;
  url: string;
  className?: string;
}

export default function PostShareButtons({
  title,
  url,
  className = "",
}: PostShareButtonsProps) {
  const [copyState, setCopyState] = useState<"idle" | "copied" | "failed">(
    "idle",
  );
  const encodedUrl = encodeURIComponent(url);
  const encodedTitle = encodeURIComponent(title);
  const shareText = encodeURIComponent(`${title} ${url}`);

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(url);
      setCopyState("copied");
    } catch {
      setCopyState("failed");
    }

    window.setTimeout(() => setCopyState("idle"), 1800);
  }

  return (
    <div className={`flex flex-wrap items-center gap-2 ${className}`}>
      <a
        href={`https://wa.me/?text=${shareText}`}
        target="_blank"
        rel="noopener noreferrer"
        className="rounded-full bg-army-green px-4 py-2 font-sans text-sm font-semibold text-white"
      >
        WhatsApp
      </a>
      <a
        href={`https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}&quote=${shareText}`}
        target="_blank"
        rel="noopener noreferrer"
        className="rounded-full bg-peach px-4 py-2 font-sans text-sm font-semibold text-army-green"
      >
        Facebook
      </a>
      <a
        href={`https://twitter.com/intent/tweet?text=${encodedTitle}&url=${encodedUrl}`}
        target="_blank"
        rel="noopener noreferrer"
        className="rounded-full bg-yellow px-4 py-2 font-sans text-sm font-semibold text-army-green"
      >
        X
      </a>
      <a
        href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}&title=${encodedTitle}`}
        target="_blank"
        rel="noopener noreferrer"
        className="rounded-full border border-army-green/20 px-4 py-2 font-sans text-sm font-semibold text-army-green"
      >
        LinkedIn
      </a>
      <button
        type="button"
        onClick={copyLink}
        className="rounded-full border border-army-green/20 px-4 py-2 font-sans text-sm font-semibold text-army-green transition-colors hover:border-army-green"
      >
        {copyState === "copied"
          ? "Link copied"
          : copyState === "failed"
            ? "Copy failed"
            : "Copy Link"}
      </button>
      <span className="sr-only" aria-live="polite">
        {copyState === "copied"
          ? "Link copied to clipboard."
          : copyState === "failed"
            ? "Unable to copy link."
            : ""}
      </span>
    </div>
  );
}
