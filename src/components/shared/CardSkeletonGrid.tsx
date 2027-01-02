type CardKind = "programme" | "campaign" | "team" | "blog" | "event";

interface CardSkeletonGridProps {
  kind: CardKind;
  count: number;
  className: string;
}

const kindLabels: Record<CardKind, string> = {
  programme: "programmes",
  campaign: "campaigns",
  team: "team members",
  blog: "stories",
  event: "events",
};

function SkeletonLine({ className = "" }: { className?: string }) {
  return <div className={`h-3 rounded bg-[#E5E7EB] ${className}`} />;
}

function CardSkeleton({ kind }: { kind: CardKind }) {
  const imageAspect =
    kind === "blog" || kind === "event"
      ? "aspect-video"
      : kind === "team"
        ? "aspect-4/3 lg:aspect-3/4"
        : "aspect-4/3";
  const cardStyle =
    kind === "team"
      ? "border border-army-green/10"
      : kind === "blog" || kind === "event"
        ? "border border-[#E5E7EB]"
        : "";

  return (
    <article
      aria-hidden="true"
      className={`animate-pulse overflow-hidden rounded-3xl bg-white shadow-sm ${cardStyle}`}
    >
      <div className={`${imageAspect} w-full bg-[#E5E7EB]`} />
      <div className={`space-y-4 ${kind === "blog" || kind === "event" ? "p-5 sm:p-6" : "p-6"}`}>
        {(kind === "programme" || kind === "blog" || kind === "event") && (
          <SkeletonLine className="w-1/3" />
        )}
        {kind === "team" && <SkeletonLine className="w-3/4" />}
        {kind === "campaign" && (
          <>
            <SkeletonLine className="h-6 w-3/4" />
            <SkeletonLine className="w-full" />
            <SkeletonLine className="w-5/6" />
          </>
        )}
        {kind !== "campaign" && <SkeletonLine className="h-6 w-4/5" />}
        {kind === "team" && <SkeletonLine className="w-1/2" />}
        {kind === "campaign" ? (
          <div className="space-y-3">
            <div className="flex justify-between gap-4">
              <SkeletonLine className="w-1/3" />
              <SkeletonLine className="w-1/3" />
            </div>
            <SkeletonLine className="h-3 w-full rounded-full" />
            <SkeletonLine className="ml-auto w-1/4" />
            <SkeletonLine className="w-2/3" />
          </div>
        ) : (
          <div className="space-y-2">
            <SkeletonLine className="w-full" />
            <SkeletonLine className="w-11/12" />
            <SkeletonLine className="w-2/3" />
          </div>
        )}
        {(kind === "campaign" || kind === "blog" || kind === "event") && (
          <SkeletonLine className="h-9 w-28 rounded-full" />
        )}
      </div>
    </article>
  );
}

export default function CardSkeletonGrid({
  kind,
  count,
  className,
}: CardSkeletonGridProps) {
  return (
    <div
      className={className}
      role="status"
      aria-label={`Loading ${kindLabels[kind]}`}
      aria-busy="true"
    >
      <span className="sr-only">Loading {kindLabels[kind]}</span>
      {Array.from({ length: count }, (_, index) => (
        <CardSkeleton key={`${kind}-${index}`} kind={kind} />
      ))}
    </div>
  );
}
