import type { HTMLAttributes, ReactNode } from "react";

interface HeadingProps extends HTMLAttributes<HTMLHeadingElement> {
  children: ReactNode;
}

export function Heading1({ children, className = "", ...props }: HeadingProps) {
  return (
    <h1 className={`font-heading text-army-green text-4xl font-semibold leading-tight md:text-5xl lg:text-6xl ${className}`} {...props}>
      {children}
    </h1>
  );
}

export function Heading2({ children, className = "", ...props }: HeadingProps) {
  return (
    <h2 className={`font-heading text-army-green text-3xl font-semibold leading-tight md:text-4xl ${className}`} {...props}>
      {children}
    </h2>
  );
}

export function Heading3({ children, className = "", ...props }: HeadingProps) {
  return (
    <h3 className={`font-heading text-army-green text-xl font-semibold leading-snug md:text-2xl ${className}`} {...props}>
      {children}
    </h3>
  );
}

export default Heading1;
