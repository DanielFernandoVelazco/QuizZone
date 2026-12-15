import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { QuizzesAdminTable } from '@/components/admin/quizzes-admin-table';

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/api';

async function fetchQuizzes(status: string, cookieHeader: string) {
  try {
    const res = await fetch(
      `${API_URL}/quizzes?status=${status}&pageSize=100`,
      { headers: { cookie: cookieHeader }, cache: 'no-store' },
    );
    if (!res.ok) return [];
    const json = await res.json();
    return json.data ?? [];
  } catch {
    return [];
  }
}

export default async function AdminQuizzesPage() {
  const cookieHeader = cookies().toString();

  const [published, draft, archived] = await Promise.all([
    fetchQuizzes('PUBLISHED', cookieHeader),
    fetchQuizzes('DRAFT', cookieHeader),
    fetchQuizzes('ARCHIVED', cookieHeader),
  ]);

  return (
    <div className="w-full px-margin py-space-xl max-w-7xl mx-auto flex flex-col gap-space-lg">
      <div>
        <h1 className="text-headline-xl-mobile md:text-headline-lg font-extrabold tracking-tight text-on-surface">
          Gestión de Quizzes
        </h1>
        <p className="text-body-md text-on-surface-variant">
          {published.length + draft.length + archived.length} quizzes en el
          sistema.
        </p>
      </div>

      <QuizzesAdminTable
        published={published}
        draft={draft}
        archived={archived}
      />
    </div>
  );
}
