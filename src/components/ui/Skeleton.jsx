const Skeleton = ({ className = '', rounded = 'rounded-lg' }) => (
  <div className={`animate-pulse bg-slate-200 ${rounded} ${className}`} />
);

export const SkeletonCard = () => (
  <div className="bg-white rounded-2xl border border-slate-100 p-6 space-y-4">
    <div className="flex items-center gap-3">
      <Skeleton className="w-12 h-12" rounded="rounded-xl" />
      <div className="flex-1 space-y-2">
        <Skeleton className="h-4 w-3/4" />
        <Skeleton className="h-3 w-1/2" />
      </div>
    </div>
    <Skeleton className="h-20" />
    <div className="flex gap-2">
      <Skeleton className="h-8 w-20" rounded="rounded-full" />
      <Skeleton className="h-8 w-20" rounded="rounded-full" />
    </div>
  </div>
);

export const SkeletonRow = () => (
  <div className="flex items-center gap-4 p-4 border-b border-slate-100">
    <Skeleton className="w-10 h-10" rounded="rounded-full" />
    <div className="flex-1 space-y-2">
      <Skeleton className="h-4 w-1/3" />
      <Skeleton className="h-3 w-1/4" />
    </div>
    <Skeleton className="h-8 w-16" rounded="rounded-full" />
  </div>
);

export const SkeletonText = ({ lines = 3 }) => (
  <div className="space-y-2">
    {Array.from({ length: lines }).map((_, i) => (
      <Skeleton key={i} className={`h-4 ${i === lines - 1 ? 'w-2/3' : 'w-full'}`} />
    ))}
  </div>
);

export default Skeleton;
