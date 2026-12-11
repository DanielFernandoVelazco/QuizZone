'use client';

import { useEffect, useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { api, ApiError } from '@/lib/api';
import { AccountSection } from '@/components/settings/account-section';
import { GameplaySection } from '@/components/settings/gameplay-section';
import { NotificationsSection } from '@/components/settings/notifications-section';
import { PrivacySection } from '@/components/settings/privacy-section';
import { SaveBar } from '@/components/settings/save-bar';
import { SettingsNav } from '@/components/settings/settings-nav';
import { Toggle } from '@/components/settings/toggle';

interface MeUser {
  id: string;
  email: string;
  username: string;
  displayName: string;
  bio: string | null;
}

interface SettingsShape {
  sfxEnabled: boolean;
  sfxVolume: number;
  musicEnabled: boolean;
  soundtrack: string;
  keyboardShortcuts: boolean;
  quickConfirm: boolean;
  webglParticles: boolean;
  dailyStreakReminder: boolean;
  reminderTime: string;
  duelChallenges: boolean;
  weeklyProgressEmail: boolean;
  publicLeaderboard: boolean;
  allowStrangerDuels: boolean;
  displayName: string;
  bio: string;
  locale: string;
}

const DEFAULT_SETTINGS: SettingsShape = {
  sfxEnabled: true,
  sfxVolume: 80,
  musicEnabled: true,
  soundtrack: 'CYBER_SYNTHWAVE',
  keyboardShortcuts: true,
  quickConfirm: true,
  webglParticles: true,
  dailyStreakReminder: true,
  reminderTime: '20:00',
  duelChallenges: true,
  weeklyProgressEmail: true,
  publicLeaderboard: true,
  allowStrangerDuels: false,
  displayName: '',
  bio: '',
  locale: 'es-LA',
};

export default function ConfiguracionPage() {
  const queryClient = useQueryClient();
  const [settings, setSettings] = useState<SettingsShape>(DEFAULT_SETTINGS);
  const [originalSettings, setOriginalSettings] =
    useState<SettingsShape>(DEFAULT_SETTINGS);
  const [activeSection, setActiveSection] = useState('gameplay');

  const { data: me } = useQuery<{ user: MeUser }>({
    queryKey: ['me-settings'],
    queryFn: () => api.get('/users/me'),
    staleTime: 5 * 60 * 1000,
  });

  // Hidratar desde el usuario
  useEffect(() => {
    if (me?.user) {
      const next: SettingsShape = {
        ...DEFAULT_SETTINGS,
        displayName: me.user.displayName,
        bio: me.user.bio ?? '',
      };
      setSettings(next);
      setOriginalSettings(next);
    }
  }, [me]);

  // Observer para cambiar sección activa
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
          }
        });
      },
      { rootMargin: '-30% 0px -60% 0px' },
    );

    ['gameplay', 'account', 'notifications', 'privacy'].forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, []);

  const saveMutation = useMutation({
    mutationFn: async (data: SettingsShape) => {
      // Actualizar displayName y bio si cambiaron
      if (
        data.displayName !== originalSettings.displayName ||
        data.bio !== originalSettings.bio
      ) {
        await api.patch('/users/me', {
          displayName: data.displayName,
          bio: data.bio,
        });
      }
      // (Opcional) guardar settings de preferencias en backend cuando exista endpoint
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['me-settings'] });
      queryClient.invalidateQueries({ queryKey: ['me'] });
      setOriginalSettings(settings);
    },
    onError: (err) => {
      const msg =
        err instanceof ApiError ? err.message : 'Error al guardar';
      toast.error(msg);
    },
  });

  const hasChanges = JSON.stringify(settings) !== JSON.stringify(originalSettings);

  const handleReset = () => {
    setSettings(originalSettings);
    toast.info('Cambios descartados');
  };

  return (
    <div className="flex flex-col w-full">
      {/* Hero */}
      <div className="relative w-full px-margin py-space-lg overflow-hidden">
        <div className="absolute -top-24 -left-20 w-96 h-96 bg-primary-container/20 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute top-1/2 right-0 w-80 h-80 bg-tertiary-container/15 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-end justify-between gap-space-md max-w-7xl mx-auto">
          <div className="flex flex-col gap-space-xs">
            <div className="flex items-center gap-space-xs text-primary font-label-sm uppercase tracking-widest">
              <span className="material-symbols-outlined text-base">tune</span>
              <span>Ajustes del Sistema</span>
            </div>
            <h1 className="text-headline-xl-mobile md:text-headline-xl text-on-surface font-extrabold tracking-tight">
              Configuración de Usuario
            </h1>
            <p className="text-body-md text-on-surface-variant max-w-xl">
              Personaliza tu experiencia de juego, notificaciones y privacidad.
            </p>
          </div>
        </div>
      </div>

      {/* Layout sidebar + sections */}
      <div className="w-full px-margin pb-space-xl">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-space-lg items-start">
          {/* Sidebar */}
          <aside className="lg:col-span-3 w-full bg-surface-container-low rounded-xl p-space-md shadow-xl lg:sticky lg:top-24">
            {me?.user && (
              <div className="flex items-center gap-space-sm pb-space-md mb-space-md bg-surface-container/60 p-space-sm rounded-lg">
                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary-container to-secondary-container text-white flex items-center justify-center font-bold text-lg">
                  {me.user.displayName.charAt(0).toUpperCase()}
                </div>
                <div className="flex flex-col min-w-0">
                  <span className="font-label-md text-label-md text-on-surface truncate">
                    {me.user.displayName}
                  </span>
                  <span className="font-caption text-caption text-primary font-mono truncate">
                    @{me.user.username}
                  </span>
                </div>
              </div>
            )}
            <SettingsNav activeId={activeSection} />
          </aside>

          {/* Sections */}
          <div className="lg:col-span-9 flex flex-col gap-space-lg min-w-0">
            <div id="gameplay" className="scroll-mt-24">
              <GameplaySection
                value={settings}
                onChange={(next) =>
                  setSettings((prev) => ({ ...prev, ...next }))
                }
              />
            </div>

            <div id="account" className="scroll-mt-24">
              <AccountSection
                value={{
                  displayName: settings.displayName,
                  bio: settings.bio,
                  locale: settings.locale,
                }}
                onChange={(next) =>
                  setSettings((prev) => ({ ...prev, ...next }))
                }
                user={{
                  email: me?.user.email ?? '',
                  username: me?.user.username ?? '',
                }}
              />
            </div>

            <div id="notifications" className="scroll-mt-24">
              <NotificationsSection
                value={{
                  dailyStreakReminder: settings.dailyStreakReminder,
                  reminderTime: settings.reminderTime,
                  duelChallenges: settings.duelChallenges,
                  weeklyProgressEmail: settings.weeklyProgressEmail,
                }}
                onChange={(next) =>
                  setSettings((prev) => ({ ...prev, ...next }))
                }
              />
            </div>

            <div id="privacy" className="scroll-mt-24">
              <PrivacySection
                value={{
                  publicLeaderboard: settings.publicLeaderboard,
                  allowStrangerDuels: settings.allowStrangerDuels,
                }}
                onChange={(next) =>
                  setSettings((prev) => ({ ...prev, ...next }))
                }
              />
            </div>
          </div>
        </div>
      </div>

      <SaveBar
        hasChanges={hasChanges}
        onSave={() => saveMutation.mutate(settings)}
        onReset={handleReset}
        saving={saveMutation.isPending}
      />
    </div>
  );
}
