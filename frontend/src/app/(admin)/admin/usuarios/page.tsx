import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { UsersAdminTable } from '@/components/admin/users-admin-table';

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/api';

interface AdminUser {
  id: string;
  email: string;
  username: string;
  displayName: string;
  role: string;
  isVerified: boolean;
  isOnline: boolean;
  createdAt: string;
  userStats: {
    level: number;
    totalXp: number;
    quizzesCompleted: number;
    accuracyAvg: number;
  } | null;
}

async function fetchUsers(cookieHeader: string): Promise<AdminUser[]> {
  try {
    const res = await fetch(`${API_URL}/admin/users`, {
      headers: { cookie: cookieHeader },
      cache: 'no-store',
    });
    if (res.status === 401 || res.status === 403) return [];
    if (!res.ok) return [];
    const json = await res.json();
    return json.data ?? [];
  } catch {
    return [];
  }
}

async function fetchMe(cookieHeader: string) {
  try {
    const res = await fetch(`${API_URL}/auth/me`, {
      headers: { cookie: cookieHeader },
      cache: 'no-store',
    });
    if (!res.ok) return null;
    const json = await res.json();
    return json.user as { id: string; role: string };
  } catch {
    return null;
  }
}

export default async function AdminUsersPage() {
  const cookieHeader = cookies().toString();
  const [users, me] = await Promise.all([
    fetchUsers(cookieHeader),
    fetchMe(cookieHeader),
  ]);

  if (!me || (me.role !== 'ADMIN' && me.role !== 'SUPERUSER')) {
    redirect('/login?next=/admin/usuarios');
  }

  return (
    <div className="w-full px-margin py-space-xl max-w-7xl mx-auto flex flex-col gap-space-lg">
      <div>
        <h1 className="text-headline-xl-mobile md:text-headline-lg font-extrabold tracking-tight text-on-surface">
          Gestión de Usuarios
        </h1>
        <p className="text-body-md text-on-surface-variant">
          {users.length} usuarios registrados.
        </p>
      </div>

      <UsersAdminTable users={users} currentUserId={me.id} />
    </div>
  );
}
