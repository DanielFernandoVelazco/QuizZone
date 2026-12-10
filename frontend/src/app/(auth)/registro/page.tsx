'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useMutation } from '@tanstack/react-query';
import Link from 'next/link';
import { toast } from 'sonner';
import { api, ApiError } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';

interface RegisterResponse {
  user: {
    id: string;
    email: string;
    username: string;
    displayName: string;
    role: string;
  };
}

export default function RegisterPage() {
  const router = useRouter();

  const [email, setEmail] = useState('');
  const [username, setUsername] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const registerMutation = useMutation({
    mutationFn: (data: {
      email: string;
      username: string;
      displayName: string;
      password: string;
    }) => api.post<RegisterResponse>('/auth/register', data),
    onSuccess: (data) => {
      toast.success(`¡Cuenta creada! Bienvenido, ${data.user.displayName}`);
      router.push('/');
      router.refresh();
    },
    onError: (err) => {
      const msg =
        err instanceof ApiError ? err.message : 'Error al registrarse';
      toast.error(msg);
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!email || !username || !displayName || !password) {
      toast.error('Completa todos los campos');
      return;
    }
    if (password !== confirmPassword) {
      toast.error('Las contraseñas no coinciden');
      return;
    }
    if (password.length < 8) {
      toast.error('La contraseña debe tener al menos 8 caracteres');
      return;
    }

    registerMutation.mutate({ email, username, displayName, password });
  };

  return (
    <Card className="p-space-lg sm:p-space-xl shadow-2xl">
      <div className="flex flex-col gap-space-lg">
        <div className="flex flex-col gap-space-xs text-center">
          <h1 className="text-headline-lg text-headline-lg font-bold text-on-surface">
            Crear Cuenta
          </h1>
          <p className="text-body-sm text-on-surface-variant">
            Únete a QuizPulse y empieza a competir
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
              htmlFor="username"
              className="font-label-sm text-label-sm text-on-surface"
            >
              Nombre de usuario
            </label>
            <Input
              id="username"
              type="text"
              autoComplete="username"
              placeholder="alex_dev"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
            />
            <span className="text-caption text-outline">
              Solo letras, números y guiones bajos (3-20 chars)
            </span>
          </div>

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="displayName"
              className="font-label-sm text-label-sm text-on-surface"
            >
              Nombre visible
            </label>
            <Input
              id="displayName"
              type="text"
              placeholder="Alex Dev"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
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
              autoComplete="new-password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            <span className="text-caption text-outline">Mínimo 8 caracteres</span>
          </div>

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="confirmPassword"
              className="font-label-sm text-label-sm text-on-surface"
            >
              Confirmar contraseña
            </label>
            <Input
              id="confirmPassword"
              type="password"
              autoComplete="new-password"
              placeholder="••••••••"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
            />
          </div>

          <Button
            type="submit"
            variant="primary"
            size="lg"
            className="w-full mt-space-sm"
            disabled={registerMutation.isPending}
          >
            {registerMutation.isPending ? 'Creando cuenta...' : 'Crear Cuenta'}
          </Button>
        </form>

        <div className="text-center text-body-sm text-on-surface-variant">
          ¿Ya tienes cuenta?{' '}
          <Link
            href="/login"
            className="text-primary hover:underline font-semibold"
          >
            Inicia sesión
          </Link>
        </div>
      </div>
    </Card>
  );
}
