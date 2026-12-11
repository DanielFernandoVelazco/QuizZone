'use client';

import { toast } from 'sonner';

interface Props {
  hasChanges: boolean;
  onSave: () => Promise<void> | void;
  onReset: () => void;
  saving?: boolean;
}

export function SaveBar({ hasChanges, onSave, onReset, saving }: Props) {
  const handleSave = async () => {
    try {
      await onSave();
      toast.success('Configuración guardada');
    } catch {
      toast.error('Error al guardar');
    }
  };

  return (
    <div className="sticky bottom-0 z-40 w-full bg-surface-container-lowest/90 backdrop-blur-xl shadow-2xl py-space-md px-margin border-t border-surface-container-high/40">
      <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-space-md">
        <div className="flex items-center gap-space-sm text-outline font-body-sm text-body-sm">
          <span className="material-symbols-outlined text-primary text-base">
            cloud_sync
          </span>
          <span>
            {hasChanges
              ? 'Tienes cambios sin guardar.'
              : 'Sin cambios pendientes.'}
          </span>
        </div>
        <div className="flex items-center gap-space-md w-full sm:w-auto justify-end">
          <button
            type="button"
            onClick={onReset}
            disabled={!hasChanges || saving}
            className="px-5 py-2.5 rounded-xl bg-surface-container-high text-on-surface-variant hover:text-on-surface hover:bg-surface-container-highest font-label-md text-label-md transition-all disabled:opacity-50 disabled:pointer-events-none"
          >
            Restablecer
          </button>
          <button
            type="button"
            onClick={handleSave}
            disabled={!hasChanges || saving}
            className="relative px-6 py-2.5 rounded-xl bg-gradient-to-r from-primary-container to-secondary-container text-on-primary-container font-label-md text-label-md font-bold shadow-[0_0_20px_-3px_rgba(99,102,241,0.45)] hover:shadow-[0_0_28px_0_rgba(99,102,241,0.6)] hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center gap-space-xs disabled:opacity-50 disabled:pointer-events-none"
          >
            <span className="material-symbols-outlined text-lg">save</span>
            <span>{saving ? 'Guardando...' : 'Guardar Cambios'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
