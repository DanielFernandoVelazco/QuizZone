'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { api } from '@/lib/api';
import { cn } from '@/lib/utils';

interface MeData {
  user: {
    id: string;
    username: string;
    displayName: string;
    avatarUrl: string | null;
  };
}

const NAV_ITEMS = [
  { href: '/', label: 'Inicio' },
  { href: '/categorias', label: 'Categorías' },
  { href: '/quizzes', label: 'Explorar Quizzes' },
  { href: '/ranking', label: 'Ranking' },
  { href: '/logros', label: 'Mis Logros' },
  { href: '/perfil', label: 'Perfil' },
  { href: '/configuracion', label: 'Configuración' },
  { href: '/admin', label: 'Admin Dashboard' },
];

export function AppHeader() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  const { data: me, isLoading } = useQuery<MeData | null>({
    queryKey: ['me'],
    queryFn: async () => {
      try {
        return await api.get<MeData>('/auth/me', {
          skipAuthRedirect: true,
          skipRefresh: true,
        });
      } catch {
        return null;
      }
    },
    staleTime: 60 * 1000,
    retry: false,
  });

  const active = (href: string) =>
    href === '/'
      ? pathname === '/'
      : pathname === href || pathname.startsWith(href + '/');

  return (
    <>
      <header className="fixed top-0 w-full z-50 bg-surface-container-lowest/80 backdrop-blur-xl shadow-[0_1px_8px_rgba(0,0,0,0.4)]">
        <div className="h-20 w-full px-margin flex items-center justify-between gap-space-md">
          <div className="flex items-center gap-space-lg shrink-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="2xl:hidden p-2 rounded-lg text-on-surface-variant hover:text-on-surface hover:bg-surface-container transition-colors"
              aria-label="Abrir menú"
            >
              <span className="material-symbols-outlined">menu</span>
            </button>

            <Link href="/" className="flex items-center gap-space-sm group">
              <span className="font-headline-sm text-headline-sm font-bold tracking-tight text-on-surface group-hover:scale-[1.02] transition-transform">
                Quiz<span className="text-primary">Pulse</span>
              </span>
            </Link>

            <nav className="hidden 2xl:flex items-center gap-space-xs">
              {NAV_ITEMS.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    'px-3 py-2 rounded-lg font-label-md text-label-md transition-colors',
                    active(item.href)
                      ? 'bg-surface-container-high text-on-surface'
                      : 'text-on-surface-variant hover:bg-surface-container hover:text-on-surface',
                  )}
                >
                  {item.label}
                </Link>
              ))}
            </nav>
          </div>

          <div className="flex-1 max-w-sm mx-space-sm hidden lg:block">
            <div className="relative flex items-center">
              <span className="material-symbols-outlined absolute left-3 text-outline select-none pointer-events-none text-lg">
                search
              </span>
              <input
                type="text"
                placeholder="Buscar quizzes, temas..."
                className="w-full bg-surface-container pl-10 pr-4 py-2 rounded-xl text-on-surface placeholder:text-outline font-body-sm text-body-sm focus:outline-none focus:ring-1 focus:ring-primary shadow-inner"
              />
            </div>
          </div>

          <div className="flex items-center gap-space-sm shrink-0">
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-surface-container-high shadow-[0_0_12px_-2px_rgba(245,158,11,0.2)]">
              <span className="text-tertiary font-label-md text-label-md select-none">
                🔥
              </span>
              <span className="font-label-md text-label-md text-on-surface">
                7 días
              </span>
            </div>

            <div className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-surface-container-high shadow-[0_0_12px_-2px_rgba(192,193,255,0.2)]">
              <span className="text-primary font-label-md text-label-md select-none">
                ⚡
              </span>
              <span className="font-label-md text-label-md text-primary">
                2,450 XP
              </span>
            </div>

            <button
              type="button"
              aria-label="Notificaciones"
              className="relative p-2 rounded-full text-on-surface-variant hover:bg-surface-container hover:text-on-surface transition-colors"
            >
              <span className="material-symbols-outlined block">
                notifications
              </span>
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-tertiary" />
            </button>

            {isLoading ? (
              <div className="w-8 h-8 rounded-full bg-surface-container-high animate-pulse" />
            ) : me ? (
              <Link
                href="/perfil"
                className="flex items-center gap-space-xs pl-space-xs group"
              >
                <div className="w-8 h-8 rounded-full bg-surface-container-highest flex items-center justify-center text-label-sm font-bold text-on-surface ring-2 ring-surface-container-highest group-hover:ring-primary transition-all">
                  {me.user.displayName.charAt(0).toUpperCase()}
                </div>
                <span className="material-symbols-outlined text-outline group-hover:text-on-surface text-lg transition-transform group-hover:translate-y-0.5">
                  expand_more
                </span>
              </Link>
            ) : (
              <Link
                href="/login"
                className="px-4 py-2 rounded-xl bg-primary text-on-primary font-label-sm text-label-sm hover:bg-primary-container transition-colors"
              >
                Iniciar sesión
              </Link>
            )}
          </div>
        </div>
      </header>

      {/* Mobile drawer */}
      {mobileOpen && (
        <>
          <div
            className="2xl:hidden fixed inset-0 bg-surface-container-lowest/80 backdrop-blur-sm z-[60]"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="2xl:hidden fixed top-0 left-0 bottom-0 w-80 max-w-[85vw] bg-surface-container z-[70] shadow-2xl flex flex-col">
            <div className="flex items-center justify-between p-space-md border-b border-surface-container-high">
              <span className="font-headline-sm text-headline-sm font-bold text-on-surface">
                Quiz<span className="text-primary">Pulse</span>
              </span>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                className="p-2 rounded-lg text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high transition-colors"
                aria-label="Cerrar menú"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            <nav className="flex flex-col gap-1 p-space-md overflow-y-auto flex-1">
              {NAV_ITEMS.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={cn(
                    'px-4 py-3 rounded-lg font-label-md text-label-md transition-colors',
                    active(item.href)
                      ? 'bg-surface-container-high text-on-surface'
                      : 'text-on-surface-variant hover:bg-surface-container hover:text-on-surface',
                  )}
                >
                  {item.label}
                </Link>
              ))}
            </nav>
          </aside>
        </>
      )}
    </>
  );
}