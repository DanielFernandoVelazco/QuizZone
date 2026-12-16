'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';

const NAV = [
  { href: '/admin', label: 'Dashboard Admin' },
  { href: '/admin/quizzes', label: 'Gestión de Quizzes' },
  { href: '/admin/preguntas', label: 'Gestión de Preguntas' },
  { href: '/admin/usuarios', label: 'Gestión de Usuarios' },
  { href: '/admin/estadisticas', label: 'Estadísticas' },
];

export function AdminHeader() {
  const pathname = usePathname();

  const active = (href: string) =>
    href === '/admin' ? pathname === '/admin' : pathname.startsWith(href);

  return (
    <header className="fixed top-0 w-full z-50 bg-surface-container-lowest/90 backdrop-blur-xl shadow-[0_1px_8px_rgba(0,0,0,0.5)]">
      <div className="h-20 w-full px-margin flex items-center justify-between gap-space-md">
        <div className="flex items-center gap-space-md shrink-0">
          <Link
            href="/admin"
            className="flex items-center gap-space-sm group"
          >
            <span className="font-headline-sm text-headline-sm font-bold tracking-tight text-on-surface group-hover:scale-[1.02] transition-transform">
              Quiz<span className="text-primary">Pulse</span>
            </span>
          </Link>

          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-surface-container-high shadow-[0_0_12px_-2px_rgba(192,193,255,0.2)]">
            <span className="w-1.5 h-1.5 rounded-full bg-tertiary animate-pulse" />
            <span className="font-label-sm text-label-sm text-primary tracking-wider uppercase">
              ADMIN CONSOLE v2.4
            </span>
          </div>
        </div>

        <nav className="hidden xl:flex items-center gap-space-xs">
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'px-3 py-2 rounded-lg font-label-md text-label-md transition-colors',
                active(item.href)
                  ? 'bg-surface-container-high text-on-surface shadow-sm'
                  : 'text-on-surface-variant hover:bg-surface-container hover:text-on-surface',
              )}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-space-sm shrink-0">
          <Link
            href="/"
            className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-surface-container-high text-on-surface-variant hover:text-on-surface font-label-sm text-label-sm transition-colors"
          >
            <span className="material-symbols-outlined text-base">
              arrow_back
            </span>
            <span>Ver sitio</span>
          </Link>
        </div>
      </div>
    </header>
  );
}
