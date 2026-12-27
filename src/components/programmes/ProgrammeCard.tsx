import Image from "next/image";
import { Heading3 } from "@/components/shared/Heading";
import Paragraph from "@/components/shared/Paragraph";
import type { PublishedProgramme } from "@/lib/programmes/public";

export default function ProgrammeCard({
  programme,
}: {
  programme: PublishedProgramme;
}) {
  const tag = programme.tag?.trim();

  return (
    <article className="overflow-hidden rounded-3xl bg-white shadow-sm">
      <div className="relative aspect-4/3 w-full">
        <Image
          src={programme.cover_image_url || "/esv_logo_512x512.png"}
          alt={programme.title}
          fill
          sizes="(max-width: 768px) 100vw, 33vw"
          unoptimized
          className="object-cover object-top"
        />
      </div>
      <div className="flex flex-col items-start gap-4 p-6">
        {tag ? (
          <span className="rounded-full bg-yellow px-3 py-1 font-sans text-xs font-semibold text-army-green">
            {tag}
          </span>
        ) : null}
        <Heading3>{programme.title}</Heading3>
        {programme.excerpt ? (
          <Paragraph>{programme.excerpt}</Paragraph>
        ) : null}
      </div>
    </article>
  );
}
