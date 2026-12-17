import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import Link from 'next/link';

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/api';

interface Question {
  id: string;
  code: string;
  prompt: string;
  difficulty: string;
  type: string;
  options: { id: string; label: string; text: string; isCorrect: boolean }[];
  author: { displayName: string };
}

async function fetchQuestions(cookieHeader: string): Promise<Question[]> {
  try {
    const res = await fetch(`${API_URL}/questions?pageSize=100`, {
      headers: { cookie: cookieHeader },
      cache: 'no-store',
    });
    if (res.status === 401) return [];
    if (!res.ok) return [];
    const json = await res.json();
    return json.data ?? [];
  } catch {
    return [];
  }
}

export default async function AdminQuestionsPage() {
  const cookieHeader = cookies().toString();
  const questions = await fetchQuestions(cookieHeader);

  return (
    <div className="w-full px-margin py-space-xl max-w-7xl mx-auto flex flex-col gap-space-lg">
      {/* Header con botón Nueva Pregunta */}
      <div className="flex items-center justify-between gap-space-md flex-wrap">
        <div>
          <h1 className="text-headline-xl-mobile md:text-headline-lg font-extrabold tracking-tight text-on-surface">
            Banco de Preguntas
          </h1>
          <p className="text-body-md text-on-surface-variant">
            {questions.length} preguntas registradas.
          </p>
        </div>

        <Link
          href="/admin/preguntas/nueva"
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary text-on-primary font-label-md text-label-md shadow-[0_0_24px_rgba(192,193,255,0.35)] hover:shadow-[0_0_30px_rgba(192,193,255,0.5)] transition-all active:scale-95"
        >
          <span className="material-symbols-outlined text-lg">add</span>
          <span>Nueva Pregunta</span>
        </Link>
      </div>

      {questions.length === 0 ? (
        <div className="rounded-2xl bg-surface-container-low p-space-xl text-center">
          <span className="material-symbols-outlined text-6xl text-outline">
            inbox
          </span>
          <p className="text-body-sm text-on-surface-variant mt-3">
            No hay preguntas para mostrar.
          </p>
        </div>
      ) : (
        <div className="flex flex-col gap-space-md">
          {questions.map((q) => (
            <div
              key={q.id}
              className="p-space-md rounded-2xl bg-surface-container-low shadow-md"
            >
              <div className="flex items-start justify-between gap-4 mb-3">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="px-2 py-0.5 rounded bg-surface-container-highest text-primary font-label-sm text-label-sm font-mono">
                    {q.code}
                  </span>
                  <span className="px-2 py-0.5 rounded bg-surface-container text-caption">
                    {q.difficulty}
                  </span>
                  <span className="px-2 py-0.5 rounded bg-surface-container text-caption">
                    {q.type}
                  </span>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <span className="font-caption text-caption text-outline">
                    Por {q.author.displayName}
                  </span>
                  <Link
                    href={`/admin/preguntas/${q.code}/editar`}
                    className="p-1.5 rounded-lg text-outline hover:text-primary hover:bg-surface-container-high transition-colors"
                    title="Editar pregunta"
                  >
                    <span className="material-symbols-outlined text-base">
                      edit
                    </span>
                  </Link>
                </div>
              </div>

              <p className="font-body-md text-on-surface font-medium mb-3">
                {q.prompt}
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                {q.options.map((opt) => (
                  <div
                    key={opt.id}
                    className={`p-2.5 rounded-lg flex items-start gap-2 ${opt.isCorrect
                        ? 'bg-primary/10 ring-1 ring-primary/30'
                        : 'bg-surface-container'
                      }`}
                  >
                    <span
                      className={`w-6 h-6 rounded flex items-center justify-center text-caption font-bold shrink-0 ${opt.isCorrect
                          ? 'bg-primary text-on-primary'
                          : 'bg-surface-container-highest text-on-surface-variant'
                        }`}
                    >
                      {opt.label}
                    </span>
                    <span className="text-body-sm text-on-surface">
                      {opt.text}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}