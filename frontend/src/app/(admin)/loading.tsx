export default function AdminLoading() {
  return (
    <div className="w-full px-margin py-space-xl max-w-7xl mx-auto flex flex-col gap-space-lg">
      <div className="flex flex-col gap-space-sm animate-pulse">
        <div className="h-4 w-40 bg-surface-container-high rounded" />
        <div className="h-10 w-80 bg-surface-container-high rounded" />
        <div className="h-4 w-1/2 bg-surface-container rounded" />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-space-md">
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className="h-32 rounded-2xl bg-surface-container-low animate-pulse"
          />
        ))}
      </div>

      <div className="h-96 rounded-2xl bg-surface-container-low animate-pulse" />
    </div>
  );
}
