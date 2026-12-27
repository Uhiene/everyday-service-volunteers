import Image from "next/image";

function getInitials(fullName: string) {
  const names = fullName.trim().split(/\s+/).filter(Boolean);

  if (names.length === 0) {
    return "ESV";
  }

  return names.length === 1
    ? names[0].slice(0, 2).toUpperCase()
    : `${names[0][0]}${names[names.length - 1][0]}`.toUpperCase();
}

export default function TeamPhoto({
  src,
  fullName,
  alt,
  sizes,
  className = "",
  imageClassName = "",
}: {
  src: string | null;
  fullName: string;
  alt: string;
  sizes: string;
  className?: string;
  imageClassName?: string;
}) {
  return (
    <div
      className={`relative ${className} overflow-hidden bg-peach/20`}
      role={src ? undefined : "img"}
      aria-label={src ? undefined : `${fullName} photo`}
    >
      {src ? (
        <Image
          src={src}
          alt={alt}
          fill
          sizes={sizes}
          unoptimized
          className={`object-cover object-top ${imageClassName}`}
        />
      ) : (
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="flex h-24 w-24 items-center justify-center rounded-full border-4 border-[#FFD93D] bg-[#2F4A2A] font-heading text-3xl font-bold text-white shadow-sm">
            {getInitials(fullName)}
          </span>
        </div>
      )}
    </div>
  );
}
