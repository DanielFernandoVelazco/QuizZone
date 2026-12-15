'use client';

import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { api, ApiError } from '@/lib/api';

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

const ROLES = ['USER', 'CREATOR', 'MODERATOR', 'ADMIN', 'SUPERUSER'];

const ROLE_COLORS: Record<string, string> = {
  USER: 'bg-surface-container-highest text-on-surface-variant',
  CREATOR: 'bg-tertiary-container/30 text-tertiary',
  MODERATOR: 'bg-primary-container/20 text-primary',
  ADMIN: 'bg-primary text-on-primary',
  SUPERUSER: 'bg-error-container text-on-error-container',
};

export function UsersAdminTable({
  users,
  currentUserId,
}: {
  users: AdminUser[];
  currentUserId: string;
}) {
  const router = useRouter();

  const changeRole = async (userId: string, role: string) => {
    try {
      await api.patch(`/admin/users/${userId}/role`, { role });
      toast.success(`Rol actualizado a ${role}`);
      router.refresh();
    } catch (err) {
      const msg = err instanceof ApiError ? err.message : 'Error';
      toast.error(msg);
    }
  };

  return (
    <div className="rounded-2xl bg-surface-container-low overflow-hidden shadow-lg">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-surface-container font-label-sm text-label-sm uppercase text-outline tracking-wider">
              <th className="py-3 px-4">Usuario</th>
              <th className="py-3 px-4 hidden md:table-cell">Email</th>
              <th className="py-3 px-4 hidden lg:table-cell text-center">
                Nivel / XP
              </th>
              <th className="py-3 px-4 hidden lg:table-cell text-center">
                Quizzes
              </th>
              <th className="py-3 px-4 text-center">Rol</th>
              <th className="py-3 px-4 text-right">Cambiar Rol</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-surface-container-highest/30 text-body-sm">
            {users.map((u) => {
              const isMe = u.id === currentUserId;
              const roleClass =
                ROLE_COLORS[u.role] ?? 'bg-surface-container text-on-surface';

              return (
                <tr
                  key={u.id}
                  className="hover:bg-surface-container/60 transition-colors"
                >
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-primary-container/30 text-primary flex items-center justify-center font-bold shrink-0">
                        {u.displayName.charAt(0).toUpperCase()}
                      </div>
                      <div className="flex flex-col min-w-0">
                        <span className="font-label-md text-on-surface font-semibold truncate">
                          {u.displayName}
                          {isMe && (
                            <span className="ml-2 px-1.5 py-0.5 rounded bg-primary/20 text-primary text-caption">
                              TÚ
                            </span>
                          )}
                        </span>
                        <span className="font-caption text-caption text-outline">
                          @{u.username}
                        </span>
                      </div>
                    </div>
                  </td>
                  <td className="py-3 px-4 hidden md:table-cell text-on-surface-variant">
                    {u.email}
                  </td>
                  <td className="py-3 px-4 hidden lg:table-cell text-center">
                    {u.userStats ? (
                      <div className="flex flex-col">
                        <span className="font-label-sm text-on-surface font-bold">
                          Nvl {u.userStats.level}
                        </span>
                        <span className="font-caption text-caption text-outline">
                          {u.userStats.totalXp.toLocaleString()} XP
                        </span>
                      </div>
                    ) : (
                      <span className="text-caption text-outline">—</span>
                    )}
                  </td>
                  <td className="py-3 px-4 hidden lg:table-cell text-center font-medium text-on-surface-variant">
                    {u.userStats?.quizzesCompleted ?? 0}
                  </td>
                  <td className="py-3 px-4 text-center">
                    <span
                      className={`px-2.5 py-1 rounded-full font-label-sm text-label-sm font-semibold ${roleClass}`}
                    >
                      {u.role}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right">
                    {isMe ? (
                      <span className="font-caption text-caption text-outline">
                        —
                      </span>
                    ) : (
                      <select
                        value={u.role}
                        onChange={(e) => changeRole(u.id, e.target.value)}
                        className="px-2 py-1 rounded-lg bg-surface-container text-on-surface font-label-sm text-label-sm focus:outline-none focus:ring-1 focus:ring-primary cursor-pointer"
                      >
                        {ROLES.map((r) => (
                          <option key={r} value={r}>
                            {r}
                          </option>
                        ))}
                      </select>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
