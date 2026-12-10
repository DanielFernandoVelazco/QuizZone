const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/api';

export interface AuthUser {
  id: string;
  email: string;
  username: string;
  displayName: string;
  role: string;
}

export interface UserStatsLite {
  level: number;
  totalXp: number;
  pulseCoins: number;
  streakDays: number;
}

export interface MeResponse {
  user: AuthUser;
  stats?: UserStatsLite;
}

/**
 * Obtiene el usuario autenticado desde el backend usando las cookies del request.
 * Devuelve null si no hay sesión.
 *
 * Uso: SOLO en Server Components o Route Handlers.
 */
export async function getCurrentUser(
  cookieHeader?: string,
): Promise<MeResponse | null> {
  try {
    const res = await fetch(`${API_URL}/auth/me`, {
      method: 'GET',
      headers: cookieHeader ? { cookie: cookieHeader } : undefined,
      credentials: 'include',
      cache: 'no-store',
    });

    if (!res.ok) return null;

    return (await res.json()) as MeResponse;
  } catch {
    return null;
  }
}

/**
 * Obtiene el usuario + stats completas (incluye level, coins, streak).
 */
export async function getCurrentUserWithStats(
  cookieHeader?: string,
): Promise<{
  user: AuthUser;
  level: number;
  totalXp: number;
  pulseCoins: number;
  streakDays: number;
} | null> {
  try {
    const res = await fetch(`${API_URL}/me/kpis`, {
      method: 'GET',
      headers: cookieHeader ? { cookie: cookieHeader } : undefined,
      credentials: 'include',
      cache: 'no-store',
    });

    if (!res.ok) return null;

    const kpis = (await res.json()) as {
      level: number;
      totalXp: number;
      pulseCoins: number;
      streakDays: number;
    };

    const me = await getCurrentUser(cookieHeader);
    if (!me) return null;

    return {
      user: me.user,
      level: kpis.level,
      totalXp: kpis.totalXp,
      pulseCoins: kpis.pulseCoins,
      streakDays: kpis.streakDays,
    };
  } catch {
    return null;
  }
}
