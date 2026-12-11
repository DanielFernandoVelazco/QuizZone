'use client';

import { useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import Link from 'next/link';
import { toast } from 'sonner';
import { api, ApiError } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';

interface LoginResponse {
  user: {
    id: string;
    email: string;
    username: string;
    displayName: string;
    role: string;
  };
}

export default function LoginPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const queryClient = useQueryClient();
  const next = searchParams.get('next') ?? '/';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const loginMutation = useMutation({
    mutationFn: (data: { email: string; password: string }) =>
      api.post<LoginResponse>('/auth/login', data),
    onSuccess: (data) => {
      toast.success(`¡Bienvenido, ${data.user.displayName}!`);
      queryClient.invalidateQueries({ queryKey: ['me'] });
      router.push(next);
      router.refresh();
    },
    onError: (err) => {
      const msg =
        err instanceof ApiError ? err.message : 'Error al iniciar sesión';
      toast.error(msg);
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      toast.error('Completa todos los campos');
      return;
    }
    loginMutation.mutate({ email, password });
  };

  return (
    <Card className="p-space-lg sm:p-space-xl shadow-2xl">
      <div className="flex flex-col gap-space-lg">
        <div className="flex flex-col gap-space-xs text-center">
          <h1 className="text-headline-lg text-headline-lg font-bold text-on-surface">
            Iniciar Sesión
          </h1>
          <p className="text-body-sm text-on-surface-variant">
            Accede para continuar tu progreso
          </p>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-space-md">
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="email"
              className="font-label-sm text-label-sm text-on-surface"
            >
              Email
            </label>
            <Input
              id="email"
              type="email"
              autoComplete="email"
              placeholder="tu@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="password"
              className="font-label-sm text-label-sm text-on-surface"
            >
              Contraseña
            </label>
            <Input
              id="password"
              type="password"
              autoComplete="current-password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <Button
            type="submit"
            variant="primary"
            size="lg"
            className="w-full mt-space-sm"
            disabled={loginMutation.isPending}
          >
            {loginMutation.isPending ? 'Iniciando...' : 'Iniciar Sesión'}
          </Button>
        </form>

        <div className="text-center text-body-sm text-on-surface-variant">
          ¿No tienes cuenta?{' '}
          <Link
            href="/registro"
            className="text-primary hover:underline font-semibold"
          >
            Regístrate
          </Link>
        </div>
      </div>
    </Card>
  );
}
