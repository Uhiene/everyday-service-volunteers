import type { HTMLAttributes, ReactNode } from "react";

interface TextProps extends HTMLAttributes<HTMLParagraphElement> {
  children: ReactNode;
}

export default function Paragraph({ children, className = "", ...props }: TextProps) {
  return (
    <p className={`font-sans text-base leading-7 text-army-green/80 ${className}`} {...props}>
      {children}
    </p>
  );
}

export function SmallText({ children, className = "", ...props }: TextProps) {
  return (
    <p className={`font-sans text-sm leading-6 text-army-green/75 ${className}`} {...props}>
      {children}
    </p>
  );
}
