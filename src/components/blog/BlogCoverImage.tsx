import ContentCoverImage from "@/components/shared/ContentCoverImage";

export default function BlogCoverImage({
  src,
  alt,
  sizes,
}: {
  src: string | null;
  alt: string;
  sizes: string;
}) {
  return (
    <ContentCoverImage
      src={src}
      alt={alt}
      sizes={sizes}
      fallbackLabel="ESV Stories"
    />
  );
}
