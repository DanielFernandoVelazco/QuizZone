export default function AppLoading() {
  return (
    <div className="w-full px-margin py-space-xl max-w-7xl mx-auto flex flex-col gap-space-lg">
      {/* Hero skeleton */}
      <div className="flex flex-col gap-space-sm animate-pulse">
        <div className="h-4 w-32 bg-surface-container-high rounded" />
        <div className="h-10 w-96 bg-surface-container-high rounded" />
        <div className="h-4 w-2/3 bg-surface-container rounded" />
      </div>

      {/* Cards skeleton */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-space-md">
        {Array.from({ length: 8 }).map((_, i) => (
          <div
            key={i}
            className="h-48 rounded-2xl bg-surface-container-low animate-pulse"
          />
        ))}
      </div>
    </div>
  );
}
