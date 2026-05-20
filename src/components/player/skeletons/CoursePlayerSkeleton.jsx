import { FileText, FolderOpen, Circle } from "lucide-react";

const SkeletonLine = ({ className = "" }) => (
  <div
    className={`h-3 w-full animate-pulse rounded bg-white/10 ${className}`}
  />
);

const SkeletonButton = ({ className = "" }) => (
  <div
    className={`h-10 w-full animate-pulse rounded-lg border border-brand-border bg-white/5 ${className}`}
  />
);

/**
 * CoursePlayerSkeleton
 * Loading state for the course player page.
 */
const CoursePlayerSkeleton = () => {
  return (
    <div className="flex flex-col lg:flex-row">
      {/* Sidebar skeleton */}
      <div className="flex h-full w-full flex-col border-b border-brand-border lg:w-80 lg:border-b-0 lg:border-r">
        <div className="border-b border-brand-border bg-slate-950/50 p-4">
          <SkeletonLine className="mb-3 h-5 w-3/4" />
          <SkeletonLine className="h-3 w-1/3" />
        </div>

        <div className="flex-1 overflow-y-auto p-2">
          {[0, 1].map((moduleIdx) => (
            <div key={moduleIdx} className="mb-2">
              <SkeletonButton className="px-3 py-2" />

              <div className="ml-6 mt-1 space-y-1">
                {[0, 1, 2].map((lessonIdx) => (
                  <div
                    key={lessonIdx}
                    className="flex w-full items-center gap-2 rounded-lg border px-3 py-2"
                  >
                    <Circle className="h-4 w-4 shrink-0 text-brand-muted opacity-50" />
                    <SkeletonLine className="h-3" />
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Main content skeleton */}
      <div className="flex flex-1 flex-col overflow-hidden">
        <div className="border-b border-brand-border bg-slate-950/50 p-4">
          <SkeletonLine className="mb-4 h-6 w-2/3" />
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 animate-pulse rounded-lg bg-white/10" />
            <div className="h-8 w-20 animate-pulse rounded-lg bg-white/10" />
            <div className="h-8 w-14 animate-pulse rounded-lg bg-white/10" />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          <div className="mx-auto max-w-4xl space-y-6">
            {[0, 1, 2].map((blockIdx) => (
              <div key={blockIdx} className="space-y-3">
                {blockIdx === 0 && (
                  <div className="h-6 w-1/2 animate-pulse rounded bg-white/10" />
                )}
                <SkeletonLine className="h-4" />
                <SkeletonLine className="h-4 w-5/6" />
                <SkeletonLine className="h-4 w-4/6" />
              </div>
            ))}

            <div className="flex flex-col items-center justify-center py-12 text-brand-muted">
              <FileText className="mb-3 h-10 w-10 opacity-50" />
              <div className="h-5 w-40 animate-pulse rounded bg-white/10" />
              <div className="mt-2 h-4 w-64 animate-pulse rounded bg-white/10" />
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between border-t border-brand-border bg-slate-950/50 p-4">
          <div className="flex items-center gap-2">
            <div className="h-10 w-28 animate-pulse rounded-lg border border-brand-border bg-white/5" />
          </div>
          <div className="h-10 w-32 animate-pulse rounded-lg border border-brand-border bg-white/5" />
          <div className="h-10 w-28 animate-pulse rounded-lg border border-brand-border bg-white/5" />
        </div>
      </div>
    </div>
  );
};

export default CoursePlayerSkeleton;
