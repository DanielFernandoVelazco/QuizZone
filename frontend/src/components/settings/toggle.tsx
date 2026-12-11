'use client';

interface ToggleProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  disabled?: boolean;
  color?: 'primary' | 'tertiary';
}

export function Toggle({
  checked,
  onChange,
  disabled,
  color = 'primary',
}: ToggleProps) {
  const activeBg =
    color === 'tertiary' ? 'bg-tertiary-container' : 'bg-primary-container';
  const dotColor =
    color === 'tertiary' ? 'bg-on-tertiary-container' : 'bg-on-primary-container';

  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={`relative inline-flex h-6 w-12 shrink-0 items-center rounded-full transition-colors disabled:opacity-50 disabled:pointer-events-none ${
        checked ? activeBg : 'bg-surface-container-highest'
      }`}
    >
      <span
        className={`inline-block h-5 w-5 rounded-full shadow-md transition-transform ${
          checked ? 'translate-x-6' : 'translate-x-0.5'
        } ${checked ? dotColor : 'bg-outline'}`}
      />
    </button>
  );
}
