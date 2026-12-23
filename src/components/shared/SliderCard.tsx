import Image from "next/image";
import type { HTMLAttributes } from "react";
import Button from "./Button";
import { Heading3 } from "./Heading";
import Paragraph from "./Paragraph";

interface SliderCardProps extends HTMLAttributes<HTMLElement> {
  image: string;
  imageAlt?: string;
  imageClassName?: string;
  badge?: string;
  title: string;
  description: string;
  buttonText: string;
  href: string;
}

export default function SliderCard({
  image,
  imageAlt = "",
  imageClassName = "",
  badge,
  title,
  description,
  buttonText,
  href,
  className = "",
  ...props
}: SliderCardProps) {
  return (
    <article className={`overflow-hidden rounded-3xl bg-white shadow-sm ${className}`} {...props}>
      <div className="relative aspect-4/3 w-full">
        <Image src={image} alt={imageAlt} fill sizes="(max-width: 768px) 100vw, 33vw" className={`object-cover object-top ${imageClassName}`} />
      </div>
      <div className="flex flex-col items-start gap-4 p-6">
        {badge ? (
          <span className="rounded-full bg-yellow px-3 py-1 font-sans text-xs font-semibold text-army-green">
            {badge}
          </span>
        ) : null}
        <Heading3>{title}</Heading3>
        <Paragraph>{description}</Paragraph>
        <Button href={href} variant="secondary" size="sm">
          {buttonText}
        </Button>
      </div>
    </article>
  );
}


