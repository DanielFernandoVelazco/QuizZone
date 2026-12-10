import Link from 'next/link';

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen w-full flex flex-col bg-surface">
      <header className="w-full py-6 px-margin">
        <Link
          href="/"
          className="inline-flex items-center gap-2 group"
        >
          <span className="font-headline-sm text-headline-sm font-bold tracking-tight text-on-surface group-hover:scale-[1.02] transition-transform">
            Quiz<span className="text-primary">Pulse</span>
          </span>
        </Link>
      </header>

      <main className="flex-1 flex items-center justify-center px-margin py-space-xl">
        <div className="w-full max-w-md">
          {children}
        </div>
      </main>

      <footer className="w-full py-6 px-margin text-center">
        <p className="font-caption text-caption text-outline">
          © 2025 QuizPulse Platform. Desafía tu mente en tiempo real.
        </p>
      </footer>
    </div>
  );
}
