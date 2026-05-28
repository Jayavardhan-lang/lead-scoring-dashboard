const LoadingSkeleton = ({ rows = 5 }) => (
  <div className="space-y-3 animate-pulse">
    {Array.from({ length: rows }).map((_, i) => (
      <div key={i} className="flex items-center gap-4 p-4 bg-dark-800/40 rounded-xl border border-dark-700/30">
        <div className="w-8 h-8 skeleton rounded-full flex-shrink-0" />
        <div className="flex-1 space-y-2">
          <div className="h-3 skeleton rounded w-1/3" />
          <div className="h-2 skeleton rounded w-1/2" />
        </div>
        <div className="h-6 skeleton rounded-full w-16" />
        <div className="h-6 skeleton rounded-full w-16" />
        <div className="h-6 skeleton rounded w-8" />
      </div>
    ))}
  </div>
);

export default LoadingSkeleton;
