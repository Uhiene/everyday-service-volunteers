"use client";

import { useState } from "react";

interface ShareButtonProps {
  title: string;
  url?: string;
  className?: string;
}

export default function ShareButton({
  title,
  url,
  className = "",
}: ShareButtonProps) {
  const [copied, setCopied] = useState(false);

  const getUrl = () => {
    if (typeof window !== "undefined") {
      if (url) return new URL(url, window.location.origin).href;
      return window.location.href;
    }
    return url || "";
  };

  const share = async () => {
    const shareUrl = getUrl();

    if (navigator.share) {
      try {
        await navigator.share({ title, url: shareUrl });
        return;
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError") return;
      }
    }

    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  const encodedUrl = encodeURIComponent(url || "");
  const encodedTitle = encodeURIComponent(title);

  return (
    <div className={`flex flex-wrap items-center gap-2 ${className}`}>
      <button
        type="button"
        onClick={share}
        className="rounded-full border border-army-green/20 px-4 py-2 font-sans text-sm font-semibold text-army-green transition-colors hover:border-army-green"
      >
        {copied ? "Link copied" : "Share"}
      </button>
      <a
        href={`https://wa.me/?text=${encodedTitle}%20${encodedUrl}`}
        target="_blank"
        rel="noopener noreferrer"
        className="rounded-full bg-army-green px-4 py-2 font-sans text-sm font-semibold text-white"
      >
        WhatsApp
      </a>
      <a
        href={`https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`}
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
    </div>
  );
}
