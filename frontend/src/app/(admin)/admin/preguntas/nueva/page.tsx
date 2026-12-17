import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import { QuestionForm } from '@/components/admin/question-form';

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/api';

async function checkAdmin(): Promise<boolean> {
  try {
    const res = await fetch(`${API_URL}/auth/me`, {
      headers: { cookie: cookies().toString() },
      cache: 'no-store',
    });
    if (!res.ok) return false;
    const json = await res.json();
    return (
      json.user?.role === 'ADMIN' ||
      json.user?.role === 'SUPERUSER' ||
      json.user?.role === 'CREATOR'
    );
  } catch {
    return false;
  }
}

export default async function NuevaPreguntaPage() {
  const isAdmin = await checkAdmin();

  if (!isAdmin) {
    redirect('/login?next=/admin/preguntas/nueva&expired=1');
  }

  return (
    <div className="w-full px-margin py-space-xl max-w-5xl mx-auto flex flex-col gap-space-lg">
      <div className="flex items-center gap-space-sm">
        <Link
          href="/admin/preguntas"
          className="p-2 rounded-lg bg-surface-container hover:bg-surface-container-high text-on-surface-variant hover:text-on-surface transition-colors"
        >
          <span className="material-symbols-outlined">arrow_back</span>
        </Link>
        <div>
          <h1 className="text-headline-lg font-extrabold tracking-tight text-on-surface">
            Nueva Pregunta
          </h1>
          <p className="text-body-md text-on-surface-variant">
            Crea una pregunta con 4 opciones y explica la respuesta correcta.
          </p>
        </div>
      </div>

      <QuestionForm mode="create" />
    </div>
  );
}
