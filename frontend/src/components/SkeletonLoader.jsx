/**
 * Apple-aligned glass skeleton placeholders.
 */
const shimmerStyle = { background: 'rgba(118, 118, 128, 0.12)' };

export function SkeletonStat() {
  return (
    <div className="apple-card p-5 space-y-3 animate-pulse">
      <div className="flex justify-between items-center">
        <div className="h-3.5 w-20 rounded-md" style={shimmerStyle} />
        <div className="h-3.5 w-8 rounded-md" style={shimmerStyle} />
      </div>
      <div className="h-9 w-16 rounded-lg" style={shimmerStyle} />
      <div className="h-3.5 w-24 rounded-full" style={shimmerStyle} />
    </div>
  );
}

export function SkeletonPipeline() {
  return (
    <div className="apple-card p-5 space-y-4 animate-pulse">
      <div className="h-4 w-36 rounded-md" style={shimmerStyle} />
      <div className="h-2.5 w-full rounded-full" style={shimmerStyle} />
      <div className="grid grid-cols-3 sm:grid-cols-6 gap-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="h-10 rounded-lg" style={shimmerStyle} />
        ))}
      </div>
    </div>
  );
}

export function SkeletonFollowUp() {
  return (
    <div className="apple-card p-4 animate-pulse flex items-center gap-3.5">
      <div className="w-10 h-10 rounded-[10px] shrink-0" style={shimmerStyle} />
      <div className="flex-1 min-w-0 space-y-2">
        <div className="h-4 w-32 rounded-md" style={shimmerStyle} />
        <div className="h-3 w-24 rounded-md" style={shimmerStyle} />
      </div>
      <div className="w-16 h-8 rounded-full shrink-0" style={shimmerStyle} />
    </div>
  );
}

export function SkeletonCard() {
  return (
    <div className="apple-card p-5 animate-pulse space-y-4">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3 flex-1 min-w-0">
          <div className="w-10 h-10 rounded-[10px] shrink-0" style={shimmerStyle} />
          <div className="space-y-2 flex-1 min-w-0">
            <div className="h-4 w-36 rounded-md" style={shimmerStyle} />
            <div className="h-3.5 w-28 rounded-md" style={shimmerStyle} />
          </div>
        </div>
        <div className="h-7 w-24 rounded-full shrink-0" style={shimmerStyle} />
      </div>
      <div className="pt-3 flex items-center justify-between border-t border-[rgba(29,29,31,0.08)]">
        <div className="h-3 w-32 rounded-md" style={shimmerStyle} />
        <div className="h-3.5 w-16 rounded-md" style={shimmerStyle} />
      </div>
    </div>
  );
}
