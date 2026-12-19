import type { HTMLAttributes } from "react";

interface StatCardProps extends HTMLAttributes<HTMLDivElement> {
  value: string;
  label: string;
  description?: string;
  accent?: "peach" | "yellow" | "green";
}

const accentClasses = {
  peach: "bg-peach/35",
  yellow: "bg-yellow/25",
  green: "bg-army-green text-white",
};

export default function StatCard({
  value,
  label,
  description,
  accent = "peach",
  className = "",
  ...props
}: StatCardProps) {
  const isGreen = accent === "green";

  return (
    <div
      className={`flex min-h-48 flex-col justify-between rounded-3xl p-6 ${accentClasses[accent]} ${className}`}
      {...props}
    >
      <p className={`font-heading text-4xl font-semibold ${isGreen ? "text-yellow" : "text-army-green"}`}>
        {value}
      </p>
      <div className="mt-6">
        <h3 className={`font-heading text-xl font-semibold ${isGreen ? "text-white" : "text-army-green"}`}>
          {label}
        </h3>
        {description ? (
          <p className={`mt-2 font-sans text-sm leading-6 ${isGreen ? "text-white/80" : "text-army-green/75"}`}>
            {description}
          </p>
        ) : null}
      </div>
    </div>
  );
}
