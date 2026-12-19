import type { HTMLAttributes } from "react";
import { Heading2 } from "./Heading";
import Paragraph from "./Paragraph";

interface SectionHeadingProps extends HTMLAttributes<HTMLDivElement> {
  badge?: string;
  title: string;
  description?: string;
  align?: "left" | "center";
}

export default function SectionHeading({
  badge,
  title,
  description,
  align = "left",
  className = "",
  ...props
}: SectionHeadingProps) {
  const alignment = align === "center" ? "text-center mx-auto items-center" : "text-left items-start";

  return (
    <div className={`flex max-w-3xl flex-col gap-4 ${alignment} ${className}`} {...props}>
      {badge ? (
        <span className="rounded-full bg-peach px-4 py-1.5 font-sans text-sm font-semibold text-army-green">
          {badge}
        </span>
      ) : null}
      <Heading2>{title}</Heading2>
      {description ? <Paragraph className="max-w-2xl">{description}</Paragraph> : null}
    </div>
  );
}
