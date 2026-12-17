export default function GameplayLoading() {
  return (
    <div className="w-full max-w-4xl mx-auto px-margin-mobile sm:px-gutter py-space-md flex flex-col gap-space-lg">
      <div className="h-32 rounded-xl bg-surface-container-low animate-pulse" />
      <div className="h-64 rounded-2xl bg-surface-container-low animate-pulse" />
      <div className="flex flex-col gap-space-sm">
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className="h-20 rounded-xl bg-surface-container animate-pulse"
          />
        ))}
      </div>
    </div>
  );
}
