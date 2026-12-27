import Image from "next/image";

export default function ContentCoverImage({
  src,
  alt,
  sizes,
  fallbackLabel,
  aspectRatio = "video",
}: {
  src: string | null;
  alt: string;
  sizes: string;
  fallbackLabel: string;
  aspectRatio?: "video" | "fourThree";
}) {
  return (
    <div
      className={`relative ${
        aspectRatio === "fourThree" ? "aspect-4/3" : "aspect-video"
      } overflow-hidden bg-[#2F4A2A]`}
    >
      {src ? (
        <Image
          src={src}
          alt={alt}
          fill
          sizes={sizes}
          unoptimized
          className="object-cover"
        />
      ) : (
        <div className="absolute inset-0" aria-hidden="true">
          <div className="absolute -right-8 -top-10 h-40 w-40 rounded-full bg-[#FFD93D]" />
          <div className="absolute -bottom-12 -left-8 h-36 w-36 rounded-full bg-[#E85D75]" />
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="rounded-full border border-white/30 bg-white/10 px-5 py-2 font-heading text-lg font-bold text-white">
              {fallbackLabel}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
