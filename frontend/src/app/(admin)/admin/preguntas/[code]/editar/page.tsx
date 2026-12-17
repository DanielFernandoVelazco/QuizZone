import { cookies } from 'next/headers';
import { redirect, notFound } from 'next/navigation';
import Link from 'next/link';
import { QuestionForm } from '@/components/admin/question-form';

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/api';

async function fetchQuestion(code: string, cookieHeader: string) {
  try {
    const res = await fetch(`${API_URL}/questions/${code}`, {
      headers: { cookie: cookieHeader },
      cache: 'no-store',
    });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}

export default async function EditarPreguntaPage({
  params,
}: {
  params: { code: string };
}) {
  const cookieHeader = cookies().toString();
  const question = await fetchQuestion(params.code, cookieHeader);

  if (!question) {
    notFound();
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
            Editar Pregunta
          </h1>
          <p className="text-body-md text-on-surface-variant">
            <span className="font-mono">#{question.code}</span>
          </p>
        </div>
      </div>

      <QuestionForm
        mode="edit"
        initialData={{
          questionCode: question.code,
          code: question.code,
          type: question.type,
          prompt: question.prompt,
          codeBlockLanguage: question.codeBlockLanguage ?? '',
          codeBlockContent: question.codeBlockContent ?? '',
          explanation: question.explanation ?? '',
          difficulty: question.difficulty,
          options: question.options.map(
            (o: {
              label: string;
              text: string;
              isCorrect: boolean;
              explanation: string | null;
            }) => ({
              label: o.label,
              text: o.text,
              isCorrect: o.isCorrect,
              explanation: o.explanation ?? '',
            }),
          ),
        }}
      />
    </div>
  );
}